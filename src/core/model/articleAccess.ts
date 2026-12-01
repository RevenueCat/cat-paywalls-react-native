import type { Article } from './article';

export const ENTITLEMENT_PREMIUM = 'premium';
export const DAILY_FREE_ARTICLE_LIMIT = 3;

export type ArticleAccess = 'open' | 'premiumPaywall' | 'dailyLimitPaywall';

/**
 * Decides what tapping an article does. The order is the rule: a premium article never opens
 * without the entitlement, and the daily free quota never gates it.
 */
export function resolveArticleAccess(
  article: Article,
  isEntitled: boolean,
  todayReadCount: number,
  dailyFreeLimit: number = DAILY_FREE_ARTICLE_LIMIT,
): ArticleAccess {
  if (isEntitled) return 'open';
  if (article.premium) return 'premiumPaywall';
  if (todayReadCount >= dailyFreeLimit) return 'dailyLimitPaywall';
  return 'open';
}

/** The premium-only part of the rule, for entry points that skip the daily quota (Bookmarks). */
export function requiresPremiumPaywall(article: Article, isEntitled: boolean): boolean {
  return article.premium && !isEntitled;
}
