import type { Article } from '../article';
import {
  DAILY_FREE_ARTICLE_LIMIT,
  ENTITLEMENT_PREMIUM,
  isDailyLimitReached,
  requiresPremiumPaywall,
  resolveHomeArticleRoute,
  type HomeArticleRoute,
} from '../articleAccess';

const free: Article = {
  title: 'Cat Titles',
  content: 'Cat Content',
  description: 'Cat description',
  author: 'Cat Author',
  date: 'Cat Date',
  cover: 'Cat Cover',
  premium: false,
};
const premium: Article = { ...free, premium: true };

const paywall: HomeArticleRoute = { kind: 'premiumPaywall' };
const underLimit: HomeArticleRoute = { kind: 'checkpoint', dailyLimitReached: false };
const atLimit: HomeArticleRoute = { kind: 'checkpoint', dailyLimitReached: true };

describe('resolveHomeArticleRoute', () => {
  const cases: [string, Article, boolean, number, HomeArticleRoute][] = [
    ['entitled reader, free article past the limit', free, true, 5, atLimit],
    ['entitled reader, free article at the limit', free, true, 3, atLimit],
    ['premium article without the entitlement shows the paywall', premium, false, 1, paywall],
    ['free article at the limit', free, false, 3, atLimit],
    ['free article over the limit', free, false, 4, atLimit],
    ['free article under the limit', free, false, 2, underLimit],
    ['premium article with the entitlement at the limit', premium, true, 3, atLimit],
    ['premium article with the entitlement under the limit', premium, true, 0, underLimit],
    ['premium wins over an unused quota', premium, false, 0, paywall],
    ['premium wins over an exhausted quota', premium, false, 3, paywall],
  ];

  it.each(cases)('%s', (_name, article, isEntitled, count, expected) => {
    expect(resolveHomeArticleRoute(article, isEntitled, count)).toEqual(expected);
  });
});

it('uses the sibling samples constants', () => {
  expect(DAILY_FREE_ARTICLE_LIMIT).toBe(3);
  expect(ENTITLEMENT_PREMIUM).toBe('premium');
});

describe('requiresPremiumPaywall', () => {
  it.each([
    ['premium article without the entitlement', premium, false, true],
    ['premium article with the entitlement', premium, true, false],
    ['free article without the entitlement', free, false, false],
    ['free article with the entitlement', free, true, false],
  ])('%s', (_name, article, isEntitled, expected) => {
    expect(requiresPremiumPaywall(article, isEntitled)).toBe(expected);
  });
});

describe('isDailyLimitReached', () => {
  it.each([
    ['below the limit', 2, false],
    ['at the limit', 3, true],
    ['above the limit', 4, true],
    ['before any read', 0, false],
  ])('%s', (_name, count, expected) => {
    expect(isDailyLimitReached(count)).toBe(expected);
  });

  it('honours a custom limit', () => {
    expect(isDailyLimitReached(4, 5)).toBe(false);
    expect(isDailyLimitReached(5, 5)).toBe(true);
  });
});
