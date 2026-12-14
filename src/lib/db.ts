import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Word, UserProgress } from './types';

const PROGRESS_KEY = 'user';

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
}

let dbPromise: Promise<IDBPDatabase<PortugueseDB>> | null = null;

export async function getDB(): Promise<IDBPDatabase<PortugueseDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PortugueseDB>('portuguese-br-db', 2, {
      async upgrade(db, oldVersion, _newVersion, transaction) {
        if (oldVersion < 1) {
          const wordStore = db.createObjectStore('words', { keyPath: 'id' });
          wordStore.createIndex('by-level', 'level');
        }

        if (oldVersion < 2) {
          // v1 keyed progress by `currentLevel`, so every save created a new
          // record and nothing was ever read back under the 'user' key.
          // Keep the record with the highest level and re-store it under a
          // fixed key. The unused v1 `audio` store is dropped.
          let salvaged: UserProgress | undefined;
          if (oldVersion >= 1) {
            // The v1 schema differs from the current one, so read it untyped.
            const legacy = transaction.objectStore('progress' as never) as unknown as {
              getAll(): Promise<UserProgress[]>;
            };
            const records = await legacy.getAll();
            salvaged = records.reduce<UserProgress | undefined>(
              (best, p) => (!best || p.currentLevel > best.currentLevel ? p : best),
              undefined,
            );
            db.deleteObjectStore('progress');
            if ((db.objectStoreNames as DOMStringList).contains('audio')) {
              db.deleteObjectStore('audio' as never);
            }
          }
          const progressStore = db.createObjectStore('progress');
          if (salvaged) {
            await progressStore.put(salvaged, PROGRESS_KEY);
          }
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllWords(): Promise<Word[]> {
  const db = await getDB();
  return db.getAll('words');
}

export async function updateWord(word: Word): Promise<void> {
  const db = await getDB();
  await db.put('words', word);
}

export async function updateWords(words: Word[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('words', 'readwrite');
  await Promise.all([...words.map(w => tx.store.put(w)), tx.done]);
}

export async function getProgress(): Promise<UserProgress | undefined> {
  const db = await getDB();
  return db.get('progress', PROGRESS_KEY);
}

export async function saveProgress(progress: UserProgress): Promise<void> {
  const db = await getDB();
  await db.put('progress', progress, PROGRESS_KEY);
}
