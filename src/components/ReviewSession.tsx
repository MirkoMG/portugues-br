'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { pronunciations } from '@/lib/pronunciation';
import { dueWords } from '@/lib/srs';
import { useKeyboard } from '@/lib/useKeyboard';

/** Most words shown in one session, so a big backlog stays manageable. */
export const SESSION_SIZE = 20;

interface ReviewSessionProps {
  onExit: () => void;
  play: (text: string) => void;
}

/**
 * One review session over the words that are due. Each word is graded once
 * (its first answer sets the next review date); missed words come back at the
 * end of the session for extra practice.
 */
export default function ReviewSession({ onExit, play }: ReviewSessionProps) {
  const words = useAppStore(s => s.words);
  const reviewWord = useAppStore(s => s.reviewWord);

  // Fixed when the session starts, so answering doesn't reshuffle it.
  const [queue, setQueue] = useState<number[]>(() =>
    dueWords(useAppStore.getState().words).slice(0, SESSION_SIZE).map(w => w.id),
  );
  const [sessionSize] = useState(queue.length);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [graded, setGraded] = useState<Record<number, boolean>>({});

  const word = words.find(w => w.id === queue[index]);
  const done = index >= queue.length;
  const remembered = Object.values(graded).filter(Boolean).length;

  const answer = (knewIt: boolean) => {
    if (!word || !revealed) return;
    if (!(word.id in graded)) {
      reviewWord(word.id, knewIt);
      setGraded(g => ({ ...g, [word.id]: knewIt }));
    }
    if (!knewIt) setQueue(q => [...q, word.id]);
    setIndex(i => i + 1);
    setRevealed(false);
  };

  useKeyboard(key => {
    if (done) {
      if (key === 'Enter' || key === 'Escape') {
        onExit();
        return true;
      }
      return;
    }
    switch (key) {
      case ' ':
      case 'Enter':
        if (!revealed) setRevealed(true);
        return true;
      case '1':
      case 'ArrowLeft':
        answer(false);
        return true;
      case '2':
      case 'ArrowRight':
        answer(true);
        return true;
      case 'p':
      case 'P':
        if (word) play(revealed ? word.phrase : word.portuguese);
        return true;
      case 'Escape':
        onExit();
        return true;
    }
  });

  if (done || !word) {
    return (
      <div className="min-h-screen p-4 bg-gradient-to-b from-green-50 to-yellow-50">
        <div className="max-w-md mx-auto pt-16 text-center">
          <div className="text-6xl mb-4">{sessionSize > 0 ? '🎉' : '✅'}</div>
          <h2 className="text-2xl font-bold text-green-700 mb-2">
            {sessionSize > 0 ? '¡Repaso completo!' : 'No hay nada que repasar'}
          </h2>
          {sessionSize > 0 && (
            <p className="text-gray-600 mb-8">
              Recordaste {remembered} de {sessionSize} a la primera.
            </p>
          )}
          <button
            onClick={onExit}
            className="bg-green-600 hover:bg-green-700 text-white py-3 px-8 rounded-full font-semibold shadow-lg"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const pronunciation = pronunciations[word.portuguese];
  const isRetry = word.id in graded;

  return (
    <div className="min-h-screen p-4 bg-gradient-to-b from-green-50 to-yellow-50">
      <div className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-4">
          <button onClick={onExit} className="text-green-700 hover:text-green-900 font-semibold">
            ← Salir
          </button>
          <span className="text-sm text-gray-500">
            {Math.min(Object.keys(graded).length + 1, sessionSize)} / {sessionSize}
            {isRetry && ' · otra vez'}
          </span>
        </div>

        <div className="bg-gray-200 rounded-full h-2 mb-6 overflow-hidden">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${(Object.keys(graded).length / sessionSize) * 100}%` }}
          />
        </div>

        <div
          onClick={() => setRevealed(true)}
          className={`rounded-3xl shadow-2xl p-8 min-h-80 flex flex-col items-center justify-center text-center transition-colors ${
            revealed ? 'bg-gradient-to-br from-blue-700 to-blue-800' : 'bg-gradient-to-br from-green-500 to-green-600 cursor-pointer'
          }`}
        >
          <div className="text-5xl font-bold text-white mb-3 drop-shadow-lg">{word.portuguese}</div>
          {pronunciation && <div className="text-xl text-yellow-200 mb-4">[{pronunciation.word}]</div>}

          {revealed ? (
            <>
              <div className="text-2xl text-white mb-4">{word.spanishMeaning}</div>
              <div className="text-lg text-white/90">&ldquo;{word.phrase}&rdquo;</div>
              <div className="text-sm text-blue-200 mt-1">{word.phraseMeaning}</div>
            </>
          ) : (
            <div className="text-white/70 mt-4">¿Qué significa? Toca para ver la respuesta</div>
          )}

          <button
            onClick={e => {
              e.stopPropagation();
              play(revealed ? word.phrase : word.portuguese);
            }}
            className="mt-6 bg-white/90 text-green-700 hover:bg-yellow-100 px-5 py-2 rounded-full font-bold shadow"
          >
            🔊 Ouvir
          </button>
        </div>

        {revealed ? (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => answer(false)}
              className="bg-red-100 hover:bg-red-200 text-red-700 py-4 rounded-2xl font-semibold shadow"
            >
              😕 No lo sabía
            </button>
            <button
              onClick={() => answer(true)}
              className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold shadow"
            >
              😎 Lo sabía
            </button>
          </div>
        ) : (
          <button
            onClick={() => setRevealed(true)}
            className="mt-6 w-full bg-yellow-400 hover:bg-yellow-300 text-blue-900 py-4 rounded-2xl font-semibold shadow"
          >
            Mostrar respuesta
          </button>
        )}

        <p className="hidden sm:block mt-4 text-center text-xs text-gray-400">
          Atajos: <kbd>Espacio</kbd> mostrar · <kbd>1</kbd>/<kbd>←</kbd> no lo sabía · <kbd>2</kbd>/<kbd>→</kbd> lo sabía · <kbd>P</kbd> escuchar · <kbd>Esc</kbd> salir
        </p>
      </div>
    </div>
  );
}
