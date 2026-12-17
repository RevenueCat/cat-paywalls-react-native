import type { Article } from './article';

export const ENTITLEMENT_PREMIUM = 'premium';
export const DAILY_FREE_ARTICLE_LIMIT = 3;

export type HomeArticleRoute =
  { kind: 'premiumPaywall' } | { kind: 'checkpoint'; dailyLimitReached: boolean };

/**
 * Decides what tapping an article on Home does. A premium-only article without the entitlement
 * keeps the presented premium paywall: Flows served at a checkpoint never show its exit offer.
 * Everything else goes to the `article_opened` checkpoint, and the dashboard decides the rest.
 */
export function resolveHomeArticleRoute(
  article: Article,
  isEntitled: boolean,
  todayReadCount: number,
  dailyFreeLimit: number = DAILY_FREE_ARTICLE_LIMIT,
): HomeArticleRoute {
  if (requiresPremiumPaywall(article, isEntitled)) return { kind: 'premiumPaywall' };
  return {
    kind: 'checkpoint',
    dailyLimitReached: isDailyLimitReached(todayReadCount, dailyFreeLimit),
  };
}

/** A premium-only article never opens without the entitlement, whatever the daily quota says. */
export function requiresPremiumPaywall(article: Article, isEntitled: boolean): boolean {
  return article.premium && !isEntitled;
}

/** Whether today's free reads have used up the quota. Sent to the `article_opened` checkpoint. */
export function isDailyLimitReached(
  todayReadCount: number,
  dailyFreeLimit: number = DAILY_FREE_ARTICLE_LIMIT,
): boolean {
  return todayReadCount >= dailyFreeLimit;
}
