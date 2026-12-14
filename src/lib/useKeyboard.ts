'use client';

import { useEffect, useRef } from 'react';

/**
 * Global keyboard shortcuts. The handler gets `event.key` and returns true when
 * it handled the key, which also prevents the browser default (e.g. Space
 * scrolling the page or "clicking" a focused button a second time).
 * Keys typed into form fields and keys with Ctrl/Alt/Cmd are ignored.
 */
export function useKeyboard(handler: (key: string) => boolean | void) {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (latest.current(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
