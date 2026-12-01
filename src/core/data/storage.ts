import AsyncStorage from '@react-native-async-storage/async-storage';

import { EMPTY_READING_RECORD, type ReadingRecord } from './readingTracker';

/** Same key names as the Compose, SwiftUI and KMP samples. Sets are stored as JSON arrays. */
export const STORAGE_KEYS = {
  lastResetDate: 'last_reset_date',
  readArticlesToday: 'read_articles_today',
  bookmarkedArticles: 'bookmarked_articles',
} as const;

export async function loadReadingRecord(): Promise<ReadingRecord> {
  const [[, lastResetDate], [, titles]] = await AsyncStorage.multiGet([
    STORAGE_KEYS.lastResetDate,
    STORAGE_KEYS.readArticlesToday,
  ]);
  if (lastResetDate === null) return EMPTY_READING_RECORD;
  return { lastResetDate, titles: parseStringArray(STORAGE_KEYS.readArticlesToday, titles) };
}

export async function saveReadingRecord(record: ReadingRecord): Promise<void> {
  if (record.lastResetDate === null) return;
  await AsyncStorage.multiSet([
    [STORAGE_KEYS.lastResetDate, record.lastResetDate],
    [STORAGE_KEYS.readArticlesToday, JSON.stringify(record.titles)],
  ]);
}

export async function loadBookmarks(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.bookmarkedArticles);
  return parseStringArray(STORAGE_KEYS.bookmarkedArticles, stored);
}

export async function saveBookmarks(titles: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.bookmarkedArticles, JSON.stringify(titles));
}

export function parseStringArray(key: string, stored: string | null): string[] {
  if (stored === null) return [];
  try {
    const parsed: unknown = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
    console.warn(`Ignoring "${key}": expected a JSON array of strings, got ${stored}`);
  } catch (error) {
    console.warn(`Ignoring "${key}": not valid JSON (${String(error)})`);
  }
  return [];
}
