import type { CustomerInfo } from 'react-native-purchases';

import { formatDate, summarizeSubscription } from '../subscriptionSummary';

function customerInfo(overrides: {
  premium?: { isActive: boolean; expirationDate: string | null; productIdentifier: string };
  activeSubscriptions?: string[];
}): CustomerInfo {
  const active = overrides.premium ? { premium: overrides.premium } : {};
  return {
    entitlements: { active, all: active, verification: 'NOT_REQUESTED' },
    activeSubscriptions: overrides.activeSubscriptions ?? [],
    firstSeen: '2026-11-18T01:19:16Z',
    originalAppUserId: '$RCAnonymousID:abc',
  } as unknown as CustomerInfo;
}

describe('formatDate', () => {
  it('formats as MMM dd, yyyy', () => {
    expect(formatDate('2026-12-31T12:00:00Z')).toBe('Dec 31, 2026');
  });

  it('shows N/A for a missing or unparseable date', () => {
    expect(formatDate(null)).toBe('N/A');
    expect(formatDate('not a date')).toBe('N/A');
  });
});

describe('summarizeSubscription', () => {
  it('summarizes an active premium subscriber', () => {
    const summary = summarizeSubscription(
      customerInfo({
        premium: {
          isActive: true,
          expirationDate: '2026-12-31T12:00:00Z',
          productIdentifier: 'cat_monthly',
        },
        activeSubscriptions: ['cat_yearly', 'cat_monthly'],
      }),
    );
    expect(summary).toEqual({
      isPremium: true,
      nextBillingDate: 'Dec 31, 2026',
      productIdentifier: 'cat_monthly',
      activeSubscriptions: ['cat_monthly', 'cat_yearly'],
      memberSince: 'Nov 18, 2026',
      userId: '$RCAnonymousID:abc',
    });
  });

  it('summarizes a free user', () => {
    const summary = summarizeSubscription(customerInfo({}));
    expect(summary.isPremium).toBe(false);
    expect(summary.nextBillingDate).toBeNull();
    expect(summary.productIdentifier).toBeNull();
  });

  it('has no billing date for a non-expiring premium grant', () => {
    const summary = summarizeSubscription(
      customerInfo({
        premium: { isActive: true, expirationDate: null, productIdentifier: 'lifetime' },
      }),
    );
    expect(summary.nextBillingDate).toBeNull();
  });
});
