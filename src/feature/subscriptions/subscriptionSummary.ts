import type { CustomerInfo } from 'react-native-purchases';

import { ENTITLEMENT_PREMIUM } from '../../core/model/articleAccess';

export type SubscriptionSummary = {
  isPremium: boolean;
  /** Formatted expiration of the premium entitlement, or null when there is none. */
  nextBillingDate: string | null;
  productIdentifier: string | null;
  activeSubscriptions: string[];
  memberSince: string;
  userId: string;
};

/** `MMM dd, yyyy`, as the Compose sample shows dates. Null or unparseable dates become N/A. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'N/A';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export function summarizeSubscription(customerInfo: CustomerInfo): SubscriptionSummary {
  const premium = customerInfo.entitlements.active[ENTITLEMENT_PREMIUM];
  const isPremium = premium?.isActive === true;
  return {
    isPremium,
    nextBillingDate:
      isPremium && premium.expirationDate ? formatDate(premium.expirationDate) : null,
    productIdentifier: isPremium ? premium.productIdentifier : null,
    activeSubscriptions: [...customerInfo.activeSubscriptions].sort(),
    memberSince: formatDate(customerInfo.firstSeen),
    userId: customerInfo.originalAppUserId,
  };
}
