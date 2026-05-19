import { create } from 'zustand';
import { Word, UserProgress } from '@/lib/types';
import { getAllWords, getWordsByLevel, updateWord, getProgress, saveProgress } from '@/lib/db';
import { words } from '@/data/words';

interface AppState {
  words: Word[];
  progress: UserProgress;
  currentLevel: number;
  isLoading: boolean;
  initialize: () => Promise<void>;
  markAsLearned: (wordId: number) => Promise<void>;
  markAsReviewed: (wordId: number) => Promise<void>;
  completeLevel: (level: number) => Promise<void>;
  getCurrentLevelWords: () => Word[];
  getLearnedCount: () => number;
}

const defaultProgress: UserProgress = {
  currentLevel: 1,
  totalLearned: 0,
  streak: 0,
  lastStudyDate: null,
  levelStats: {
    1: { learned: 0, reviewed: 0 },
    2: { learned: 0, reviewed: 0 },
    3: { learned: 0, reviewed: 0 },
    4: { learned: 0, reviewed: 0 },
    5: { learned: 0, reviewed: 0 },
    6: { learned: 0, reviewed: 0 },
    7: { learned: 0, reviewed: 0 },
    8: { learned: 0, reviewed: 0 },
    9: { learned: 0, reviewed: 0 },
    10: { learned: 0, reviewed: 0 },
  },
};

export const useAppStore = create<AppState>((set, get) => ({
  words: [],
  progress: defaultProgress,
  currentLevel: 1,
  isLoading: true,

  initialize: async () => {
    set({ isLoading: true });
    try {
      let storedWords = await getAllWords();

      if (storedWords.length === 0) {
        for (const word of words) {
          await updateWord(word);
        }
        storedWords = await getAllWords();
      }

      const progress = await getProgress();

      set({
        words: storedWords,
        progress: progress || defaultProgress,
        currentLevel: progress?.currentLevel || 1,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error initializing:', error);
      set({ words: words, progress: defaultProgress, isLoading: false });
    }
  },

  markAsLearned: async (wordId: number) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word || word.learned) return;

    const updatedWord = { ...word, learned: true };
    await updateWord(updatedWord);

    const levelStats = { ...progress.levelStats };
    levelStats[word.level] = {
      ...levelStats[word.level],
      learned: levelStats[word.level].learned + 1,
    };

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const newStreak = progress.lastStudyDate === yesterday || progress.lastStudyDate === today
      ? progress.streak
      : progress.lastStudyDate === today
        ? progress.streak
        : 0;

    const newProgress = {
      ...progress,
      totalLearned: progress.totalLearned + 1,
      lastStudyDate: today,
      streak: newStreak + (newStreak === 0 && progress.lastStudyDate !== today ? 1 : 0),
      levelStats,
    };

    await saveProgress(newProgress);

    set({
      words: words.map(w => w.id === wordId ? updatedWord : w),
      progress: newProgress,
    });
  },

  markAsReviewed: async (wordId: number) => {
    const { words, progress } = get();
    const word = words.find(w => w.id === wordId);
    if (!word) return;

    const updatedWord = { ...word, timesReviewed: word.timesReviewed + 1 };
    await updateWord(updatedWord);

    const levelStats = { ...progress.levelStats };
    levelStats[word.level] = {
      ...levelStats[word.level],
      reviewed: levelStats[word.level].reviewed + 1,
    };

    const newProgress = { ...progress, levelStats };
    await saveProgress(newProgress);

    set({
      words: words.map(w => w.id === wordId ? updatedWord : w),
      progress: newProgress,
    });
  },

  completeLevel: async (level: number) => {
    const { progress } = get();
    const newProgress = {
      ...progress,
      currentLevel: level + 1,
    };
    await saveProgress(newProgress);
    set({ currentLevel: level + 1, progress: newProgress });
  },

  getCurrentLevelWords: () => {
    const { words, currentLevel } = get();
    return words.filter(w => w.level === currentLevel);
  },

  getLearnedCount: () => {
    const { words } = get();
    return words.filter(w => w.learned).length;
  },
}));