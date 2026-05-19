'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { levels } from '@/data/words';
import { Word } from '@/lib/types';
import { pronunciations } from '@/lib/pronunciation';
import { conjugations } from '@/data/conjugations';
import { usageTips } from '@/data/usageTips';

export default function Home() {
  const { words, progress, currentLevel, isLoading, initialize, markAsLearned, completeLevel, getCurrentLevelWords, getLearnedCount } = useAppStore();
  const [view, setView] = useState<'levels' | 'words' | 'flashcard'>('levels');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('pf_dora');
  const [showPhrase, setShowPhrase] = useState(false);
  const [conjugationTab, setConjugationTab] = useState<'present' | 'past' | 'future'>('present');

  const voices = [
    { id: 'pf_dora', name: 'Dora', gender: 'female', emoji: '👩' },
    { id: 'pm_alex', name: 'Alex', gender: 'male', emoji: '👨' },
    { id: 'pm_santa', name: 'Santa', gender: 'male', emoji: '👴' },
  ];

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-indigo-600">Cargando...</div>
      </div>
    );
  }

  const currentLevelWords = getCurrentLevelWords();
  const learnedInLevel = currentLevelWords.filter(w => w.learned).length;
  const totalWords = words.length;
  const relatedWords = words.filter(w => w.category === selectedWord?.category && w.id !== selectedWord?.id).slice(0, 4);
  const wordConjugation = conjugations[selectedWord?.portuguese?.trim() || ''];
  const usageTip = usageTips[selectedWord?.portuguese?.trim() || ''];

  const playAudio = async (text: string) => {
    try {
      const response = await fetch(`http://localhost:8000/tts?text=${encodeURIComponent(text)}&voice=${selectedVoice}`);
      if (!response.ok) {
        console.log('Error:', response.status);
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio();
      
      audio.onloadeddata = () => {
        audio.play().catch(e => console.log('Play error:', e));
      };
      audio.onerror = (e) => {
        console.log('Audio load error:', e);
      };
      audio.src = url;
    } catch (error) {
      console.log('TTS no disponible:', error);
    }
  };

  const handleWordClick = (word: Word) => {
    setSelectedWord(word);
    setIsFlipped(false);
    setView('flashcard');
  };

  const handleNextWord = () => {
    if (!selectedWord) return;
    const currentIndex = currentLevelWords.findIndex(w => w.id === selectedWord.id);
    if (currentIndex < currentLevelWords.length - 1) {
      setSelectedWord(currentLevelWords[currentIndex + 1]);
      setIsFlipped(false);
    }
  };

  const handlePreviousWord = () => {
    if (!selectedWord) return;
    const currentIndex = currentLevelWords.findIndex(w => w.id === selectedWord.id);
    if (currentIndex > 0) {
      setSelectedWord(currentLevelWords[currentIndex - 1]);
      setIsFlipped(false);
    }
  };

  const handleMarkLearned = async () => {
    if (selectedWord) {
      await markAsLearned(selectedWord.id);
      setSelectedWord({ ...selectedWord, learned: true });
    }
  };

  const handleCompleteLevel = async () => {
    if (currentLevel < 10) {
      await completeLevel(currentLevel);
      setView('levels');
    }
  };

  const handleLevelClick = (levelId: number) => {
    if (levelId <= currentLevel) {
      useAppStore.setState({ currentLevel: levelId });
      setView('words');
    }
  };

  if (view === 'flashcard' && selectedWord) {
    return (
      <div className="min-h-screen p-4 bg-gradient-to-b from-green-50 to-yellow-50">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setView('words')}
            className="mb-4 text-green-700 hover:text-green-900 font-semibold flex items-center gap-2"
          >
            ← Volver a palabras
          </button>

          {/* Card - Click to flip */}
          <div className="relative h-96 cursor-pointer perspective-1000" onClick={() => setIsFlipped(!isFlipped)}>
            <div className={`absolute w-full h-full transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              
              {/* FRONT - Palavra (Brazilian Green) */}
              <div className="absolute w-full h-full bg-gradient-to-br from-green-500 to-green-600 rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center backface-hidden">
                <div className="absolute top-4 right-4 text-green-200 text-xs font-medium px-3 py-1 bg-white/20 rounded-full">
                  PALAVRA
                </div>
                
                <div className="text-5xl font-bold text-white mb-3 text-center drop-shadow-lg">
                  {selectedWord.portuguese}
                </div>
                
                {pronunciations[selectedWord.portuguese] && (
                  <div className="text-2xl text-yellow-200 mb-4 font-medium">
                    [{pronunciations[selectedWord.portuguese].word}]
                  </div>
                )}
                
                <div className="text-xl text-white/90 mb-6">{selectedWord.spanishMeaning}</div>
                
                {selectedWord.spanishCognate && (
                  <div className="text-sm text-yellow-200 bg-white/10 px-4 py-2 rounded-full">
                    Cognado: {selectedWord.spanishCognate}
                  </div>
                )}
                
                <button
                  onClick={(e) => { e.stopPropagation(); playAudio(selectedWord.portuguese); }}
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
                  "{selectedWord.phrase}"
                </div>
                
                {pronunciations[selectedWord.portuguese] && (
                  <div className="text-xl text-yellow-200 mb-4 font-medium">
                    [{pronunciations[selectedWord.portuguese].phrase}]
                  </div>
                )}
                
                <div className="text-lg text-white/90 mb-2">{selectedWord.phraseMeaning}</div>
                
                <div className="text-sm text-blue-200 mt-2 mb-6">{selectedWord.spanishMeaning}</div>
                
                <button
                  onClick={(e) => { e.stopPropagation(); playAudio(selectedWord.phrase); }}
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
                onClick={handlePreviousWord}
                className="text-green-600 hover:text-green-800 disabled:opacity-50 font-medium"
                disabled={currentLevelWords.findIndex(w => w.id === selectedWord.id) === 0}
              >
                ← Anterior
              </button>
              <span className="text-gray-500">{currentLevelWords.findIndex(w => w.id === selectedWord.id) + 1} / {currentLevelWords.length}</span>
              <button
                onClick={handleNextWord}
                className="text-green-600 hover:text-green-800 disabled:opacity-50 font-medium"
                disabled={currentLevelWords.findIndex(w => w.id === selectedWord.id) === currentLevelWords.length - 1}
              >
                Siguiente →
              </button>
            </div>

            {!selectedWord.learned ? (
              <button
                onClick={handleMarkLearned}
                className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-full font-semibold transition-colors shadow-lg"
              >
                ✓ Marcar como aprendido
              </button>
            ) : (
              <div className="bg-green-100 text-green-700 py-3 px-6 rounded-full text-center font-semibold">
                ✓ Ya aprendido
              </div>
            )}

            {learnedInLevel === currentLevelWords.length && currentLevel < 10 && (
              <button
                onClick={handleCompleteLevel}
                className="bg-yellow-500 hover:bg-yellow-400 text-blue-900 py-3 px-6 rounded-full font-semibold transition-colors"
              >
                🚀 Desbloquear siguiente nivel
              </button>
            )}
          </div>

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
                        onClick={(e) => { e.stopPropagation(); playAudio(value); }}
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
                {relatedWords.map((word) => (
                  <button
                    key={word.id}
                    onClick={() => {
                      setSelectedWord(word);
                      setIsFlipped(false);
                    }}
                    className="text-left p-3 rounded-lg bg-gray-50 hover:bg-green-50 transition-colors border border-gray-100 hover:border-green-200"
                  >
                    <div className="text-sm font-semibold text-gray-800">{word.portuguese.trim()}</div>
                    <div className="text-xs text-gray-500">{word.spanishMeaning}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'words') {
    return (
      <div className="min-h-screen p-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setView('levels')}
            className="mb-4 text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            ← Volver a niveles
          </button>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-indigo-800 mb-2">
              Nivel {currentLevel}: {levels[currentLevel - 1]?.title}
            </h2>
            <p className="text-gray-600 mb-4">{levels[currentLevel - 1]?.description}</p>
            <div className="bg-gray-100 rounded-full h-3 mb-2">
              <div
                className="bg-green-500 h-3 rounded-full transition-all"
                style={{ width: `${(learnedInLevel / currentLevelWords.length) * 100}%` }}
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
                onClick={() => handleWordClick(word)}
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
            {voices.map((voice) => (
              <button
                key={voice.id}
                onClick={() => setSelectedVoice(voice.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-md ${
                  selectedVoice === voice.id
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-yellow-100'
                }`}
              >
                {voice.emoji} {voice.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-sm text-gray-500">Tu progreso</div>
              <div className="text-2xl font-bold text-green-700">{getLearnedCount()} / {totalWords}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Racha actual</div>
              <div className="text-2xl font-bold text-yellow-600">🔥 {progress.streak}</div>
            </div>
          </div>
          <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-500 to-yellow-400 h-3 rounded-full transition-all"
              style={{ width: `${(getLearnedCount() / totalWords) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-l-4 border-green-500">
          <h2 className="text-xl font-bold text-blue-800 mb-4">Nivel actual: {currentLevel}</h2>
          <button
            onClick={() => setView('words')}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-colors shadow-lg"
          >
            📚 Continuar aprendiendo
          </button>
        </div>

        <div className="grid gap-3">
          {levels.map((level) => {
            const levelWords = words.filter(w => w.level === level.id);
            const learned = levelWords.filter(w => w.learned).length;
            const isUnlocked = level.id <= currentLevel;

            return (
              <div
                key={level.id}
                onClick={() => handleLevelClick(level.id)}
                className={`bg-white rounded-xl p-4 shadow-md transition-all border-l-4 ${
                  isUnlocked 
                    ? level.id <= currentLevel - 1 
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