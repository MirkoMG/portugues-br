'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAppStore, displayStreak, MAX_LEVEL } from '@/store/useAppStore';
import { levels } from '@/data/words';
import { dueWords, nextDueDate, localDate } from '@/lib/srs';
import { useTts, VOICES } from '@/lib/useTts';
import Flashcard from '@/components/Flashcard';
import ReviewSession, { SESSION_SIZE } from '@/components/ReviewSession';

type View = 'levels' | 'words' | 'flashcard' | 'review';

interface Route {
  view: View;
  level?: number;
  wordId?: number;
}

/** The current screen lives in the URL so Back/Forward and reloads work. */
function routeToSearch(route: Route): string {
  switch (route.view) {
    case 'levels':
      return '';
    case 'words':
      return `?level=${route.level}`;
    case 'flashcard':
      return `?level=${route.level}&word=${route.wordId}`;
    case 'review':
      return '?review';
  }
}

function searchToRoute(search: string): Route {
  const params = new URLSearchParams(search);
  if (params.has('review')) return { view: 'review' };
  const level = Number(params.get('level')) || undefined;
  const wordId = Number(params.get('word')) || undefined;
  if (level && wordId) return { view: 'flashcard', level, wordId };
  if (level) return { view: 'words', level };
  return { view: 'levels' };
}

/** Locked levels and unknown words fall back to the nearest valid screen. */
function sanitize(route: Route): Route {
  const { unlockedLevel, words } = useAppStore.getState();
  if (route.view === 'words' || route.view === 'flashcard') {
    if (!route.level || route.level < 1 || route.level > unlockedLevel) return { view: 'levels' };
    if (route.view === 'flashcard' && !words.some(w => w.id === route.wordId && w.level === route.level)) {
      return { view: 'words', level: route.level };
    }
  }
  return route;
}

function formatDate(isoDate: string): string {
  if (isoDate === localDate(1)) return 'mañana';
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

export default function Home() {
  const {
    words, progress, unlockedLevel, viewingLevel, isLoading,
    initialize, setViewingLevel, completeLevel, getViewingLevelWords,
  } = useAppStore();
  const { voice, setVoice, source, checkServer, play } = useTts();
  const [route, setRoute] = useState<Route>({ view: 'levels' });

  const applyRoute = useCallback(
    (next: Route): Route => {
      const safe = sanitize(next);
      if (safe.level) setViewingLevel(safe.level);
      setRoute(safe);
      return safe;
    },
    [setViewingLevel],
  );

  const navigate = useCallback(
    (next: Route, { replace = false } = {}) => {
      const safe = applyRoute(next);
      const url = window.location.pathname + routeToSearch(safe);
      if (replace) {
        window.history.replaceState(null, '', url);
      } else {
        window.history.pushState(null, '', url);
        window.scrollTo(0, 0);
      }
    },
    [applyRoute],
  );

  useEffect(() => {
    initialize().then(() => {
      const safe = applyRoute(searchToRoute(window.location.search));
      window.history.replaceState(null, '', window.location.pathname + routeToSearch(safe));
    });
    const onPopState = () => applyRoute(searchToRoute(window.location.search));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialize, applyRoute]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-indigo-600">Cargando...</div>
      </div>
    );
  }

  const view = route.view;
  const currentLevelWords = getViewingLevelWords();
  const learnedInLevel = currentLevelWords.filter(w => w.learned).length;
  const totalWords = words.length;
  const learnedCount = words.filter(w => w.learned).length;
  const dueCount = dueWords(words).length;
  const nextReview = nextDueDate(words);
  const selectedWord = view === 'flashcard' ? words.find(w => w.id === route.wordId) : undefined;
  const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

  const canUnlockNext =
    currentLevelWords.length > 0 &&
    learnedInLevel === currentLevelWords.length &&
    viewingLevel === unlockedLevel &&
    unlockedLevel < MAX_LEVEL;

  const handleCompleteLevel = async () => {
    if (canUnlockNext) {
      await completeLevel(viewingLevel);
      navigate({ view: 'levels' });
    }
  };

  const openLevel = (levelId: number) => {
    if (levelId <= unlockedLevel) navigate({ view: 'words', level: levelId });
  };

  if (view === 'review') {
    return <ReviewSession onExit={() => navigate({ view: 'levels' })} play={play} />;
  }

  if (view === 'flashcard' && selectedWord) {
    return (
      <Flashcard
        key={selectedWord.id}
        word={selectedWord}
        levelWords={currentLevelWords}
        canUnlockNext={canUnlockNext}
        onBack={() => navigate({ view: 'words', level: viewingLevel })}
        onSelect={wordId => navigate({ view: 'flashcard', level: viewingLevel, wordId }, { replace: true })}
        onCompleteLevel={handleCompleteLevel}
        play={play}
      />
    );
  }

  if (view === 'words') {
    return (
      <div className="min-h-screen p-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => navigate({ view: 'levels' })}
            className="mb-4 text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            ← Volver a niveles
          </button>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-indigo-800 mb-2">
              Nivel {viewingLevel}: {levels[viewingLevel - 1]?.title}
            </h2>
            <p className="text-gray-600 mb-4">{levels[viewingLevel - 1]?.description}</p>
            <div className="bg-gray-100 rounded-full h-3 mb-2">
              <div
                className="bg-green-500 h-3 rounded-full transition-all"
                style={{ width: `${percent(learnedInLevel, currentLevelWords.length)}%` }}
              />
            </div>
            <div className="text-sm text-gray-600 text-center">
              {learnedInLevel} / {currentLevelWords.length} aprendidas
            </div>
          </div>

          <div className="grid gap-3">
            {currentLevelWords.map((word) => (
              <div
                key={word.id}
                onClick={() => navigate({ view: 'flashcard', level: viewingLevel, wordId: word.id })}
                className={`bg-white rounded-xl p-4 shadow-md cursor-pointer hover:shadow-lg transition-all ${
                  word.learned ? 'border-2 border-green-400' : ''
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-bold text-lg text-indigo-800">{word.portuguese}</div>
                    <div className="text-gray-600 text-sm">{word.spanishMeaning}</div>
                  </div>
                  <div className="text-2xl">
                    {word.learned ? '✅' : '📖'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 bg-gradient-to-b from-green-50 via-yellow-50 to-blue-50">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8 pt-4">
          <h1 className="text-4xl font-bold text-green-700 mb-2">Português BR 🇧🇷</h1>
          <p className="text-gray-600">Aprende português brasileiro coloquial</p>
          
          <div className="mt-6 flex justify-center gap-2">
            {VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => setVoice(v.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-md ${
                  voice === v.id
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-yellow-100'
                }`}
              >
                {v.emoji} {v.name}
              </button>
            ))}
          </div>
          <button
            onClick={checkServer}
            title="Toca para comprobar de nuevo"
            className="mt-3 text-xs text-gray-500 hover:text-gray-700"
          >
            {source === 'server'
              ? '🔊 Audio: servidor Kokoro'
              : source === 'browser'
                ? '🗣️ Audio: voz del navegador (servidor no disponible)'
                : '⏳ Comprobando audio…'}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-sm text-gray-500">Tu progreso</div>
              <div className="text-2xl font-bold text-green-700">{learnedCount} / {totalWords}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Racha actual</div>
              <div className="text-2xl font-bold text-yellow-600">🔥 {displayStreak(progress)}</div>
            </div>
          </div>
          <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-500 to-yellow-400 h-3 rounded-full transition-all"
              style={{ width: `${percent(learnedCount, totalWords)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-l-4 border-green-500">
          <h2 className="text-xl font-bold text-blue-800 mb-4">Nivel actual: {unlockedLevel}</h2>
          {dueCount > 0 ? (
            <button
              onClick={() => navigate({ view: 'review' })}
              className="w-full mb-3 bg-yellow-400 hover:bg-yellow-300 text-blue-900 py-4 px-6 rounded-xl font-semibold text-lg transition-colors shadow-lg"
            >
              🔁 Repasar ({Math.min(dueCount, SESSION_SIZE)}{dueCount > SESSION_SIZE ? ` de ${dueCount}` : ''})
            </button>
          ) : (
            learnedCount > 0 && (
              <div className="mb-3 text-center text-sm text-gray-500">
                ✓ Todo repasado{nextReview ? ` · próximo repaso: ${formatDate(nextReview)}` : ''}
              </div>
            )
          )}
          <button
            onClick={() => openLevel(unlockedLevel)}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-colors shadow-lg"
          >
            📚 Continuar aprendiendo
          </button>
        </div>

        <div className="grid gap-3">
          {levels.map((level) => {
            const levelWords = words.filter(w => w.level === level.id);
            const learned = levelWords.filter(w => w.learned).length;
            const isUnlocked = level.id <= unlockedLevel;

            return (
              <div
                key={level.id}
                onClick={() => openLevel(level.id)}
                className={`bg-white rounded-xl p-4 shadow-md transition-all border-l-4 ${
                  isUnlocked 
                    ? level.id < unlockedLevel 
                      ? 'border-green-500 cursor-pointer hover:shadow-lg hover:bg-green-50' 
                      : 'border-yellow-400 cursor-pointer hover:shadow-lg hover:bg-yellow-50'
                    : 'border-gray-300 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-green-700">Nivel {level.id}</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-700 font-medium">{level.title}</span>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">{level.description}</div>
                  </div>
                  <div className="text-right">
                    {isUnlocked ? (
                      learned === levelWords.length ? (
                        <span className="text-green-600 font-semibold">✅</span>
                      ) : (
                        <span className="text-blue-600 font-medium">{learned}/{levelWords.length}</span>
                      )
                    ) : (
                      <span className="text-gray-400">🔒</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}