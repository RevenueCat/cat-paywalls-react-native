/**
 * Daily reading quota. A read is a unique article title per local day. The reset is lazy:
 * nothing is cleared at midnight, the first read recorded on a new day starts a fresh set.
 */
export type ReadingRecord = {
  /** Local calendar date (`yyyy-MM-dd`) the titles below were read on. */
  lastResetDate: string | null;
  titles: string[];
};

export const EMPTY_READING_RECORD: ReadingRecord = { lastResetDate: null, titles: [] };

/** Device-local calendar date as `yyyy-MM-dd`, the same format the sibling samples persist. */
export function localDateString(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayReadCount(record: ReadingRecord, today: string): number {
  return record.lastResetDate === today ? record.titles.length : 0;
}

export function recordRead(record: ReadingRecord, title: string, today: string): ReadingRecord {
  if (record.lastResetDate !== today) {
    return { lastResetDate: today, titles: [title] };
  }
  if (record.titles.includes(title)) {
    return record;
  }
  return { lastResetDate: today, titles: [...record.titles, title] };
}
