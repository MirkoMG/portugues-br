import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Word, UserProgress } from './types';

interface PortugueseDB extends DBSchema {
  words: {
    key: number;
    value: Word;
    indexes: { 'by-level': number };
  };
  progress: {
    key: string;
    value: UserProgress;
  };
  audio: {
    key: number;
    value: string;
  };
}

let dbPromise: Promise<IDBPDatabase<PortugueseDB>> | null = null;

export async function getDB(): Promise<IDBPDatabase<PortugueseDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PortugueseDB>('portuguese-br-db', 1, {
      upgrade(db) {
        const wordStore = db.createObjectStore('words', { keyPath: 'id' });
        wordStore.createIndex('by-level', 'level');

        db.createObjectStore('progress', { keyPath: 'currentLevel' });

        db.createObjectStore('audio', { keyPath: 'wordId' });
      },
    });
  }
  return dbPromise;
}

export async function getAllWords(): Promise<Word[]> {
  const db = await getDB();
  return db.getAll('words');
}

export async function getWordsByLevel(level: number): Promise<Word[]> {
  const db = await getDB();
  return db.getAllFromIndex('words', 'by-level', level);
}

export async function updateWord(word: Word): Promise<void> {
  const db = await getDB();
  await db.put('words', word);
}

export async function getProgress(): Promise<UserProgress | undefined> {
  const db = await getDB();
  return db.get('progress', 'user');
}

export async function saveProgress(progress: UserProgress): Promise<void> {
  const db = await getDB();
  await db.put('progress', progress);
}

export async function getAudioCache(wordId: number): Promise<string | undefined> {
  const db = await getDB();
  return db.get('audio', wordId);
}

export async function saveAudioCache(wordId: number, audioUrl: string): Promise<void> {
  const db = await getDB();
  await db.put('audio', { wordId, url: audioUrl } as any);
}