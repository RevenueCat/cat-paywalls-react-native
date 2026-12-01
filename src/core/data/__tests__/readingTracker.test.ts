import {
  EMPTY_READING_RECORD,
  localDateString,
  recordRead,
  todayReadCount,
} from '../readingTracker';

describe('localDateString', () => {
  it('formats the local calendar date as yyyy-MM-dd with zero padding', () => {
    expect(localDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('todayReadCount', () => {
  it('is 0 when nothing was ever read', () => {
    expect(todayReadCount(EMPTY_READING_RECORD, '2026-11-30')).toBe(0);
  });

  it('is 0 when the stored reads are from another day (lazy reset)', () => {
    expect(todayReadCount({ lastResetDate: '2026-11-29', titles: ['a', 'b'] }, '2026-11-30')).toBe(
      0,
    );
  });

  it('counts the titles read today', () => {
    expect(todayReadCount({ lastResetDate: '2026-11-30', titles: ['a', 'b'] }, '2026-11-30')).toBe(
      2,
    );
  });
});

describe('recordRead', () => {
  it('starts a fresh set on a new day', () => {
    const record = { lastResetDate: '2026-11-29', titles: ['a', 'b', 'c'] };
    expect(recordRead(record, 'd', '2026-11-30')).toEqual({
      lastResetDate: '2026-11-30',
      titles: ['d'],
    });
  });

  it('adds a new title on the same day', () => {
    const record = { lastResetDate: '2026-11-30', titles: ['a'] };
    expect(recordRead(record, 'b', '2026-11-30').titles).toEqual(['a', 'b']);
  });

  it('counts re-opening the same article once (set semantics)', () => {
    const record = { lastResetDate: '2026-11-30', titles: ['a'] };
    const updated = recordRead(record, 'a', '2026-11-30');
    expect(updated).toBe(record);
    expect(todayReadCount(updated, '2026-11-30')).toBe(1);
  });
});
