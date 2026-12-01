import { useNavigation } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import Purchases from 'react-native-purchases';
import RevenueCatUI from 'react-native-purchases-ui';

import { useEntitlement } from '../../core/data/EntitlementProvider';
import { assertPurchasesConfigured, errorMessage, hasPremium } from '../../core/data/purchases';
import type { Article } from '../../core/model/article';
import type { RootNavigation } from '../../core/navigation/routes';

/**
 * Presents the current offering's paywall for a premium-only article and resolves with whether
 * the user now has `premium`.
 *
 * presentPaywall, not the embedded <RevenueCatUI.Paywall>: only the presented paywall shows the
 * dashboard-configured exit offer when the user leaves. The promise settles after the paywall
 * and any exit offer are gone. No requiredEntitlementIdentifier: the caller already decided the
 * paywall must show.
 *
 * The unlock is read from CustomerInfo, not from the PAYWALL_RESULT: on Android a restore keeps
 * the paywall open, and closing the exit offer that follows reports CANCELLED although premium is
 * now active. Purchase and restore errors are shown by the paywall itself.
 */
export async function presentPremiumPaywall(): Promise<boolean> {
  assertPurchasesConfigured();
  await RevenueCatUI.presentPaywall();
  return hasPremium(await Purchases.getCustomerInfo());
}

/** Shows the premium paywall and opens the tapped article once it is unlocked. */
export function usePremiumArticlePaywall(): (article: Article) => Promise<void> {
  const navigation = useNavigation<RootNavigation>();
  const { refresh } = useEntitlement();
  const presenting = useRef(false);

  return useCallback(
    async (article: Article) => {
      if (presenting.current) return;
      presenting.current = true;
      try {
        const unlocked = await presentPremiumPaywall();
        await refresh();
        if (unlocked) navigation.push('Article', { article });
      } catch (error) {
        Alert.alert('No paywall available', errorMessage(error));
      } finally {
        presenting.current = false;
      }
    },
    [navigation, refresh],
  );
}
