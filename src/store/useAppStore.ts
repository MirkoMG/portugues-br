import { create } from 'zustand';
import { Word, UserProgress } from '@/lib/types';
import { getAllWords, updateWord, updateWords, getProgress, saveProgress } from '@/lib/db';
import { words as seedWords, levels } from '@/data/words';
import { localDate, initialSchedule, scheduleReview } from '@/lib/srs';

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
  markAsUnlearned: (wordId: number) => Promise<void>;
  reviewWord: (wordId: number, remembered: boolean) => Promise<void>;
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

/** Streak fields after studying (learning or reviewing) today. */
function studiedToday(progress: UserProgress): Pick<UserProgress, 'streak' | 'lastStudyDate'> {
  const last = progress.lastStudyDate;
  const streak =
    last === localDate() ? Math.max(progress.streak, 1)
    : last === localDate(-1) ? progress.streak + 1
    : 1;
  return { streak, lastStudyDate: localDate() };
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
    const word: Word = prev
      ? {
          ...seed,
          learned: prev.learned,
          timesReviewed: prev.timesReviewed,
          interval: prev.interval,
          ease: prev.ease,
          dueDate: prev.dueDate,
        }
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

    const updatedWord: Word = { ...word, learned: true, ...initialSchedule() };
    await updateWord(updatedWord);

    const stats = progress.levelStats[word.level] ?? emptyStats();
    const newProgress: UserProgress = {
      ...progress,
      ...studiedToday(progress),
      totalLearned: progress.totalLearned + 1,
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

  markAsUnlearned: async (wordId: number) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word || !word.learned) return;

    const updatedWord: Word = {
      ...word,
      learned: false,
      interval: undefined,
      ease: undefined,
      dueDate: undefined,
    };
    await updateWord(updatedWord);

    const stats = progress.levelStats[word.level] ?? emptyStats();
    const newProgress: UserProgress = {
      ...progress,
      totalLearned: Math.max(0, progress.totalLearned - 1),
      levelStats: {
        ...progress.levelStats,
        [word.level]: { ...stats, learned: Math.max(0, stats.learned - 1) },
      },
    };
    await saveProgress(newProgress);

    set({
      words: words.map(w => (w.id === wordId ? updatedWord : w)),
      progress: newProgress,
    });
  },

  reviewWord: async (wordId: number, remembered: boolean) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word || !word.learned) return;

    const updatedWord: Word = {
      ...word,
      ...scheduleReview(word, remembered),
      timesReviewed: word.timesReviewed + 1,
    };
    await updateWord(updatedWord);

    const stats = progress.levelStats[word.level] ?? emptyStats();
    const newProgress: UserProgress = {
      ...progress,
      ...studiedToday(progress),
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
