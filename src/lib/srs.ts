import { Word } from './types';

/** Simplified SM-2 spaced repetition scheduling. */

export const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const MAX_INTERVAL_DAYS = 180;

/** YYYY-MM-DD in the user's local time zone. */
export function localDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export type Schedule = Required<Pick<Word, 'interval' | 'ease' | 'dueDate'>>;

/** Schedule for a word that was just marked as learned: first review tomorrow. */
export function initialSchedule(): Schedule {
  return { interval: 1, ease: DEFAULT_EASE, dueDate: localDate(1) };
}

/** Next schedule after a review. */
export function scheduleReview(word: Word, remembered: boolean): Schedule {
  const ease = word.ease ?? DEFAULT_EASE;
  if (!remembered) {
    return { interval: 1, ease: Math.max(MIN_EASE, ease - 0.2), dueDate: localDate(1) };
  }
  const prev = word.interval ?? 0;
  const interval = Math.min(
    MAX_INTERVAL_DAYS,
    prev < 1 ? 1 : prev === 1 ? 3 : Math.round(prev * ease),
  );
  return { interval, ease, dueDate: localDate(interval) };
}

/** Learned words are due on their due date; ones learned before SRS existed are due now. */
export function isDue(word: Word, today = localDate()): boolean {
  return word.learned && (!word.dueDate || word.dueDate <= today);
}

/** Due words, most overdue first. */
export function dueWords(words: Word[], today = localDate()): Word[] {
  return words
    .filter(w => isDue(w, today))
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '') || a.id - b.id);
}

/** Earliest upcoming due date among learned words that are not yet due. */
export function nextDueDate(words: Word[], today = localDate()): string | undefined {
  return words
    .filter(w => w.learned && w.dueDate && w.dueDate > today)
    .map(w => w.dueDate as string)
    .sort()[0];
}
