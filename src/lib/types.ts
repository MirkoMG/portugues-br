export interface Word {
  id: number;
  level: number;
  portuguese: string;
  spanishCognate?: string;
  spanishMeaning: string;
  spanishPronunciation?: string;
  phrase: string;
  phraseMeaning: string;
  phrasePronunciation?: string;
  category: string;
  learned: boolean;
  timesReviewed: number;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  words: Word[];
  unlocked: boolean;
  completed: boolean;
}

export interface UserProgress {
  /** Highest level the user has unlocked (not the level being viewed). */
  currentLevel: number;
  totalLearned: number;
  streak: number;
  lastStudyDate: string | null;
  levelStats: {
    [level: number]: { learned: number; reviewed: number };
  };
}
