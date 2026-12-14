'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Word } from '@/lib/types';
import { pronunciations } from '@/lib/pronunciation';
import { conjugations } from '@/data/conjugations';
import { usageTips } from '@/data/usageTips';
import { useKeyboard } from '@/lib/useKeyboard';

interface FlashcardProps {
  word: Word;
  /** Words of the level being studied, in order. */
  levelWords: Word[];
  canUnlockNext: boolean;
  onBack: () => void;
  onSelect: (wordId: number) => void;
  onCompleteLevel: () => void;
  play: (text: string) => void;
}

/** Render with `key={word.id}` so the flip state resets for each word. */
export default function Flashcard({
  word, levelWords, canUnlockNext, onBack, onSelect, onCompleteLevel, play,
}: FlashcardProps) {
  const markAsLearned = useAppStore(s => s.markAsLearned);
  const markAsUnlearned = useAppStore(s => s.markAsUnlearned);
  const [isFlipped, setIsFlipped] = useState(false);
  const [conjugationTab, setConjugationTab] = useState<'present' | 'past' | 'future'>('present');

  const selectedIndex = levelWords.findIndex(w => w.id === word.id);
  const relatedWords = levelWords.filter(w => w.category === word.category && w.id !== word.id).slice(0, 4);
  const wordConjugation = conjugations[word.portuguese];
  const usageTip = usageTips[word.portuguese];
  const pronunciation = pronunciations[word.portuguese];

  const goPrevious = () => {
    if (selectedIndex > 0) onSelect(levelWords[selectedIndex - 1].id);
  };

  const goNext = () => {
    if (selectedIndex >= 0 && selectedIndex < levelWords.length - 1) onSelect(levelWords[selectedIndex + 1].id);
  };

  /** Mark as learned, then move on to the next word that still needs learning. */
  const markLearned = async () => {
    if (word.learned) return;
    await markAsLearned(word.id);
    const after = levelWords.slice(selectedIndex + 1).find(w => !w.learned);
    const before = levelWords.slice(0, Math.max(selectedIndex, 0)).find(w => !w.learned);
    const next = after ?? before;
    if (next) onSelect(next.id);
  };

  useKeyboard(key => {
    switch (key) {
      case ' ':
        setIsFlipped(f => !f);
        return true;
      case 'ArrowLeft':
        goPrevious();
        return true;
      case 'ArrowRight':
        goNext();
        return true;
      case 'Enter':
        markLearned();
        return true;
      case 'p':
      case 'P':
        play(isFlipped ? word.phrase : word.portuguese);
        return true;
      case 'Escape':
        onBack();
        return true;
    }
  });

  return (
    <div className="min-h-screen p-4 bg-gradient-to-b from-green-50 to-yellow-50">
      <div className="max-w-md mx-auto">
        <button
          onClick={onBack}
          className="mb-4 text-green-700 hover:text-green-900 font-semibold flex items-center gap-2"
        >
          ← Volver a palabras
        </button>

        {/* Card - Click to flip */}
        <div className="relative h-96 cursor-pointer perspective-1000" onClick={() => setIsFlipped(f => !f)}>
          <div className={`absolute w-full h-full transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
            
            {/* FRONT - Palavra (Brazilian Green) */}
            <div className="absolute w-full h-full bg-gradient-to-br from-green-500 to-green-600 rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center backface-hidden">
              <div className="absolute top-4 right-4 text-green-200 text-xs font-medium px-3 py-1 bg-white/20 rounded-full">
                PALAVRA
              </div>
              
              <div className="text-5xl font-bold text-white mb-3 text-center drop-shadow-lg">
                {word.portuguese}
              </div>
              
              {pronunciation && (
                <div className="text-2xl text-yellow-200 mb-4 font-medium">
                  [{pronunciation.word}]
                </div>
              )}
              
              <div className="text-xl text-white/90 mb-6">{word.spanishMeaning}</div>
              
              {word.spanishCognate && (
                <div className="text-sm text-yellow-200 bg-white/10 px-4 py-2 rounded-full">
                  Cognado: {word.spanishCognate}
                </div>
              )}
              
              <button
                onClick={(e) => { e.stopPropagation(); play(word.portuguese); }}
                className="mt-auto bg-white text-green-600 hover:bg-yellow-100 px-6 py-3 rounded-full font-bold shadow-lg transition-all hover:scale-105 flex items-center gap-2"
              >
                🔊 Ouvir palavra
              </button>
              
              <div className="absolute bottom-4 text-white/50 text-xs">
                Toca para ver a frase →
              </div>
            </div>

            {/* BACK - Frase (Brazilian Blue) */}
            <div className="absolute w-full h-full bg-gradient-to-br from-blue-700 to-blue-800 rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center backface-hidden rotate-y-180">
              <div className="absolute top-4 right-4 text-blue-200 text-xs font-medium px-3 py-1 bg-white/20 rounded-full">
                FRASE
              </div>
              
              <div className="text-3xl font-bold text-white mb-3 text-center drop-shadow-lg">
                &ldquo;{word.phrase}&rdquo;
              </div>
              
              {pronunciation && (
                <div className="text-xl text-yellow-200 mb-4 font-medium">
                  [{pronunciation.phrase}]
                </div>
              )}
              
              <div className="text-lg text-white/90 mb-2">{word.phraseMeaning}</div>
              
              <div className="text-sm text-blue-200 mt-2 mb-6">{word.spanishMeaning}</div>
              
              <button
                onClick={(e) => { e.stopPropagation(); play(word.phrase); }}
                className="mt-auto bg-yellow-400 text-blue-800 hover:bg-yellow-300 px-6 py-3 rounded-full font-bold shadow-lg transition-all hover:scale-105 flex items-center gap-2"
              >
                🔊 Ouvir frase
              </button>
              
              <div className="absolute bottom-4 text-white/50 text-xs">
                ← Toca para ver a palavra
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <button
              onClick={goPrevious}
              className="text-green-600 hover:text-green-800 disabled:opacity-50 font-medium"
              disabled={selectedIndex <= 0}
            >
              ← Anterior
            </button>
            <span className="text-gray-500">{selectedIndex + 1} / {levelWords.length}</span>
            <button
              onClick={goNext}
              className="text-green-600 hover:text-green-800 disabled:opacity-50 font-medium"
              disabled={selectedIndex < 0 || selectedIndex === levelWords.length - 1}
            >
              Siguiente →
            </button>
          </div>

          {!word.learned ? (
            <button
              onClick={markLearned}
              className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-full font-semibold transition-colors shadow-lg"
            >
              ✓ Marcar como aprendido
            </button>
          ) : (
            <div className="bg-green-100 text-green-700 py-3 px-6 rounded-full font-semibold flex items-center justify-between">
              <span>✓ Ya aprendido</span>
              <button
                onClick={() => markAsUnlearned(word.id)}
                className="text-sm font-medium text-green-700 underline hover:text-green-900"
              >
                ↩ Desmarcar
              </button>
            </div>
          )}

          {canUnlockNext && (
            <button
              onClick={onCompleteLevel}
              className="bg-yellow-500 hover:bg-yellow-400 text-blue-900 py-3 px-6 rounded-full font-semibold transition-colors"
            >
              🚀 Desbloquear siguiente nivel
            </button>
          )}
        </div>

        <p className="hidden sm:block mt-3 text-center text-xs text-gray-400">
          Atajos: <kbd>Espacio</kbd> voltear · <kbd>←</kbd>/<kbd>→</kbd> navegar · <kbd>Enter</kbd> aprendido · <kbd>P</kbd> escuchar · <kbd>Esc</kbd> volver
        </p>

        {/* Usage Tip */}
        {usageTip && (
          <div className="mt-6 bg-white rounded-xl p-4 shadow-md border-l-4 border-yellow-400">
            <div className="text-xs font-semibold text-yellow-600 uppercase tracking-wide mb-1">💡 Dica de uso</div>
            <p className="text-sm text-gray-700">{usageTip}</p>
          </div>
        )}

        {/* Conjugations */}
        {wordConjugation && (
          <div className="mt-4 bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-4 pt-4 pb-2">
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-3">📝 Conjugações</div>
              <div className="flex gap-2 mb-3">
                {(['present', 'past', 'future'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setConjugationTab(tab)}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                      conjugationTab === tab
                        ? 'bg-blue-600 text-white shadow'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {tab === 'present' ? 'Presente' : tab === 'past' ? 'Passado' : 'Futuro'}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-4 pb-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Eu', value: wordConjugation[conjugationTab].eu },
                  { label: 'Você', value: wordConjugation[conjugationTab].voce },
                  { label: 'Ele/Ela', value: wordConjugation[conjugationTab].eleEla },
                  { label: 'Nós', value: wordConjugation[conjugationTab].nos },
                  { label: 'Vocês', value: wordConjugation[conjugationTab].voces },
                  { label: 'Eles/Elas', value: wordConjugation[conjugationTab].elesElas },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs font-medium text-gray-500 w-14">{label}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); play(value); }}
                      className="text-sm text-gray-800 hover:text-blue-600 flex items-center gap-1"
                    >
                      {value}
                      <span className="text-xs">🔊</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Related Words */}
        {relatedWords.length > 0 && (
          <div className="mt-4 bg-white rounded-xl shadow-md p-4">
            <div className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-3">
              🔗 Palavras relacionadas
            </div>
            <div className="grid grid-cols-2 gap-2">
              {relatedWords.map((related) => (
                <button
                  key={related.id}
                  onClick={() => onSelect(related.id)}
                  className="text-left p-3 rounded-lg bg-gray-50 hover:bg-green-50 transition-colors border border-gray-100 hover:border-green-200"
                >
                  <div className="text-sm font-semibold text-gray-800">{related.portuguese}</div>
                  <div className="text-xs text-gray-500">{related.spanishMeaning}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
