import { create } from 'zustand';
import { Word, UserProgress } from '@/lib/types';
import { getAllWords, updateWord, updateWords, getProgress, saveProgress } from '@/lib/db';
import { words as seedWords, levels } from '@/data/words';

export const MAX_LEVEL = levels.length;

interface AppState {
  words: Word[];
  progress: UserProgress;
  /** Highest level unlocked so far. */
  unlockedLevel: number;
  /** Level currently open in the words / flashcard views. */
  viewingLevel: number;
  isLoading: boolean;
  initialize: () => Promise<void>;
  setViewingLevel: (level: number) => void;
  markAsLearned: (wordId: number) => Promise<void>;
  markAsReviewed: (wordId: number) => Promise<void>;
  completeLevel: (level: number) => Promise<void>;
  getViewingLevelWords: () => Word[];
  getLearnedCount: () => number;
}

const emptyStats = () => ({ learned: 0, reviewed: 0 });

const defaultProgress: UserProgress = {
  currentLevel: 1,
  totalLearned: 0,
  streak: 0,
  lastStudyDate: null,
  levelStats: Object.fromEntries(levels.map(l => [l.id, emptyStats()])),
};

/** YYYY-MM-DD in the user's local time zone. */
function localDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Streak after studying today. */
function nextStreak(progress: UserProgress): number {
  if (progress.lastStudyDate === localDate()) return Math.max(progress.streak, 1);
  if (progress.lastStudyDate === localDate(-1)) return progress.streak + 1;
  return 1;
}

/** Streak to display: it lapses once a whole day has been missed. */
export function displayStreak(progress: UserProgress): number {
  const last = progress.lastStudyDate;
  return last === localDate() || last === localDate(-1) ? progress.streak : 0;
}

/**
 * Combine the bundled word list with what is stored: the bundled content wins
 * (so corrections and new words reach existing users) while the user's
 * learned/reviewed state is kept.
 */
function mergeWords(stored: Word[]): { merged: Word[]; changed: Word[] } {
  const byId = new Map(stored.map(w => [w.id, w]));
  const changed: Word[] = [];
  const merged = seedWords.map(seed => {
    const prev = byId.get(seed.id);
    const word = prev
      ? { ...seed, learned: prev.learned, timesReviewed: prev.timesReviewed }
      : seed;
    if (!prev || JSON.stringify(prev) !== JSON.stringify(word)) changed.push(word);
    return word;
  });
  return { merged, changed };
}

export const useAppStore = create<AppState>((set, get) => ({
  words: [],
  progress: defaultProgress,
  unlockedLevel: 1,
  viewingLevel: 1,
  isLoading: true,

  initialize: async () => {
    set({ isLoading: true });
    try {
      const { merged, changed } = mergeWords(await getAllWords());
      if (changed.length > 0) await updateWords(changed);

      const progress = (await getProgress()) ?? defaultProgress;
      const unlockedLevel = Math.min(Math.max(progress.currentLevel, 1), MAX_LEVEL);

      set({
        words: merged,
        progress,
        unlockedLevel,
        viewingLevel: unlockedLevel,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error initializing:', error);
      set({ words: seedWords, progress: defaultProgress, isLoading: false });
    }
  },

  setViewingLevel: (level: number) => {
    if (level >= 1 && level <= get().unlockedLevel) set({ viewingLevel: level });
  },

  markAsLearned: async (wordId: number) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word || word.learned) return;

    const updatedWord = { ...word, learned: true };
    await updateWord(updatedWord);

    const stats = progress.levelStats[word.level] ?? emptyStats();
    const newProgress: UserProgress = {
      ...progress,
      totalLearned: progress.totalLearned + 1,
      streak: nextStreak(progress),
      lastStudyDate: localDate(),
      levelStats: {
        ...progress.levelStats,
        [word.level]: { ...stats, learned: stats.learned + 1 },
      },
    };
    await saveProgress(newProgress);

    set({
      words: words.map(w => (w.id === wordId ? updatedWord : w)),
      progress: newProgress,
    });
  },

  markAsReviewed: async (wordId: number) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word) return;

    const updatedWord = { ...word, timesReviewed: word.timesReviewed + 1 };
    await updateWord(updatedWord);

    const stats = progress.levelStats[word.level] ?? emptyStats();
    const newProgress: UserProgress = {
      ...progress,
      levelStats: {
        ...progress.levelStats,
        [word.level]: { ...stats, reviewed: stats.reviewed + 1 },
      },
    };
    await saveProgress(newProgress);

    set({
      words: words.map(w => (w.id === wordId ? updatedWord : w)),
      progress: newProgress,
    });
  },

  completeLevel: async (level: number) => {
    const { progress, unlockedLevel } = get();
    // Never lower the unlocked level, e.g. when replaying an earlier level.
    const newUnlocked = Math.min(Math.max(unlockedLevel, level + 1), MAX_LEVEL);
    if (newUnlocked === unlockedLevel) return;

    const newProgress = { ...progress, currentLevel: newUnlocked };
    await saveProgress(newProgress);
    set({ unlockedLevel: newUnlocked, progress: newProgress });
  },

  getViewingLevelWords: () => {
    const { words, viewingLevel } = get();
    return words.filter(w => w.level === viewingLevel);
  },

  getLearnedCount: () => get().words.filter(w => w.learned).length,
}));
