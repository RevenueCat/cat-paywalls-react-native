import AsyncStorage from '@react-native-async-storage/async-storage';

import { withBookmark } from '../BookmarksProvider';
import {
  STORAGE_KEYS,
  loadBookmarks,
  loadReadingRecord,
  parseStringArray,
  saveBookmarks,
  saveReadingRecord,
} from '../storage';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

it('uses the same storage keys as the sibling samples', () => {
  expect(STORAGE_KEYS).toEqual({
    lastResetDate: 'last_reset_date',
    readArticlesToday: 'read_articles_today',
    bookmarkedArticles: 'bookmarked_articles',
  });
});

describe('reading record', () => {
  it('loads an empty record when nothing is stored', async () => {
    expect(await loadReadingRecord()).toEqual({ lastResetDate: null, titles: [] });
  });

  it('round-trips through AsyncStorage', async () => {
    await saveReadingRecord({ lastResetDate: '2026-11-30', titles: ['a', 'b'] });
    expect(await AsyncStorage.getItem('read_articles_today')).toBe('["a","b"]');
    expect(await loadReadingRecord()).toEqual({ lastResetDate: '2026-11-30', titles: ['a', 'b'] });
  });
});

describe('bookmarks', () => {
  it('round-trips through AsyncStorage', async () => {
    await saveBookmarks(['Effective Kotlin']);
    expect(await loadBookmarks()).toEqual(['Effective Kotlin']);
  });

  it('sets a title on and off', () => {
    expect(withBookmark(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(withBookmark(['a', 'b'], 'a', false)).toEqual(['b']);
  });

  it('changes nothing when the title already has that state', () => {
    expect(withBookmark(['a', 'b'], 'a', true)).toEqual(['a', 'b']);
    expect(withBookmark(['a'], 'b', false)).toEqual(['a']);
  });
});

describe('parseStringArray', () => {
  it('returns an empty list for a missing value', () => {
    expect(parseStringArray('key', null)).toEqual([]);
  });

  it('parses a JSON array of strings', () => {
    expect(parseStringArray('key', '["a","b"]')).toEqual(['a', 'b']);
  });

  it('warns and drops corrupt data instead of crashing', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseStringArray('key', '{oops')).toEqual([]);
    expect(parseStringArray('key', '[1,2]')).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
