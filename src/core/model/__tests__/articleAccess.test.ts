import type { Article } from '../article';
import {
  DAILY_FREE_ARTICLE_LIMIT,
  ENTITLEMENT_PREMIUM,
  requiresPremiumPaywall,
  resolveArticleAccess,
  type ArticleAccess,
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

describe('resolveArticleAccess', () => {
  // Union of the Compose, SwiftUI and KMP cases.
  const cases: [string, Article, boolean, number, ArticleAccess][] = [
    ['entitled reader opens a free article past the limit', free, true, 5, 'open'],
    ['entitled reader opens a free article at the limit', free, true, 3, 'open'],
    [
      'premium article without the entitlement shows the paywall',
      premium,
      false,
      1,
      'premiumPaywall',
    ],
    ['free article at the limit shows the daily paywall', free, false, 3, 'dailyLimitPaywall'],
    ['free article over the limit shows the daily paywall', free, false, 4, 'dailyLimitPaywall'],
    ['free article under the limit opens', free, false, 2, 'open'],
    ['premium article with the entitlement opens at the limit', premium, true, 3, 'open'],
    ['premium article with the entitlement opens past the limit', premium, true, 10, 'open'],
    ['premium wins over an unused quota', premium, false, 0, 'premiumPaywall'],
    ['premium wins over an exhausted quota', premium, false, 3, 'premiumPaywall'],
  ];

  it.each(cases)('%s', (_name, article, isEntitled, count, expected) => {
    expect(resolveArticleAccess(article, isEntitled, count)).toBe(expected);
  });

  it('uses the sibling samples constants', () => {
    expect(DAILY_FREE_ARTICLE_LIMIT).toBe(3);
    expect(ENTITLEMENT_PREMIUM).toBe('premium');
  });
});

describe('requiresPremiumPaywall', () => {
  it.each([
    [premium, false, true],
    [premium, true, false],
    [free, false, false],
    [free, true, false],
  ])('premium=%#', (article, isEntitled, expected) => {
    expect(requiresPremiumPaywall(article, isEntitled)).toBe(expected);
  });
});
