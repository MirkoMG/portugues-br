'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const TTS_URL = process.env.NEXT_PUBLIC_TTS_URL ?? 'http://localhost:8000';
const VOICE_STORAGE_KEY = 'portugues-br:voice';

export const VOICES = [
  { id: 'pf_dora', name: 'Dora', emoji: '👩' },
  { id: 'pm_alex', name: 'Alex', emoji: '👨' },
  { id: 'pm_santa', name: 'Santa', emoji: '👴' },
] as const;

const DEFAULT_VOICE = VOICES[0].id;

/** Where audio comes from: the Kokoro server, or the browser's built-in voice. */
export type TtsSource = 'checking' | 'server' | 'browser';

function readSavedVoice(): string {
  if (typeof window === 'undefined') return DEFAULT_VOICE;
  const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
  return VOICES.some(v => v.id === saved) ? (saved as string) : DEFAULT_VOICE;
}

function speakWithBrowser(text: string) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 0.8;
  speechSynthesis.speak(utterance);
}

export function useTts() {
  const [voice, setVoiceState] = useState<string>(readSavedVoice);
  const [source, setSource] = useState<TtsSource>('checking');
  const current = useRef<{ audio: HTMLAudioElement; url: string } | null>(null);

  const setVoice = useCallback((id: string) => {
    setVoiceState(id);
    window.localStorage.setItem(VOICE_STORAGE_KEY, id);
  }, []);

  const checkServer = useCallback(async () => {
    setSource('checking');
    try {
      const res = await fetch(`${TTS_URL}/health`, { signal: AbortSignal.timeout(3000) });
      setSource(res.ok ? 'server' : 'browser');
    } catch {
      setSource('browser');
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkServer, 0);
    return () => clearTimeout(timer);
  }, [checkServer]);

  const stop = useCallback(() => {
    if (current.current) {
      current.current.audio.pause();
      URL.revokeObjectURL(current.current.url);
      current.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) speechSynthesis.cancel();
  }, []);

  useEffect(() => stop, [stop]);

  const play = useCallback(
    async (text: string) => {
      stop();
      try {
        const res = await fetch(`${TTS_URL}/tts?text=${encodeURIComponent(text)}&voice=${voice}`);
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        const url = URL.createObjectURL(await res.blob());
        const audio = new Audio(url);
        current.current = { audio, url };
        const release = () => {
          URL.revokeObjectURL(url);
          if (current.current?.audio === audio) current.current = null;
        };
        audio.onended = release;
        audio.onerror = release;
        await audio.play().catch(e => {
          release();
          throw e;
        });
        setSource('server');
      } catch (error) {
        console.log('Servidor TTS no disponible, usando voz del navegador:', error);
        setSource('browser');
        speakWithBrowser(text);
      }
    },
    [voice, stop],
  );

  return { voice, setVoice, source, checkServer, play };
}
