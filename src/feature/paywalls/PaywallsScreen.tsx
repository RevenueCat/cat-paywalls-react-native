import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import type { CustomerInfo, PurchasesOffering } from 'react-native-purchases';
import RevenueCatUI from 'react-native-purchases-ui';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  errorMessage,
  fetchCurrentOffering,
  hasPremium,
  isPurchaseCancelled,
  purchase,
} from '../../core/data/purchases';
import { SlideToUnlock } from '../../core/designsystem/components/SlideToUnlock';
import { CatProgress, MessageView } from '../../core/designsystem/components/StatusViews';
import type { ScreenProps } from '../../core/navigation/routes';

type OfferingState =
  | { status: 'loading' }
  | { status: 'ready'; offering: PurchasesOffering }
  | { status: 'error'; message: string };

/**
 * The daily-limit paywall: the server-driven paywall embedded full screen, plus a custom
 * slide-to-subscribe control that buys the current offering's first package directly.
 * Embedded paywalls do not show exit offers; premium-only articles use presentPaywall instead.
 */
export function PaywallsScreen({ navigation }: ScreenProps<'Paywalls'>) {
  const [state, setState] = useState<OfferingState>({ status: 'loading' });
  const [purchasing, setPurchasing] = useState(false);
  const closed = useRef(false);

  // Both the paywall and the slider can finish the flow; only the first one may pop the screen.
  const close = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    navigation.goBack();
  }, [navigation]);

  const load = useCallback(() => {
    fetchCurrentOffering().then(
      (offering) => setState({ status: 'ready', offering }),
      (error) => setState({ status: 'error', message: errorMessage(error) }),
    );
  }, []);

  useEffect(load, [load]);

  const retryLoad = () => {
    setState({ status: 'loading' });
    load();
  };

  if (state.status === 'loading') return <CatProgress />;
  if (state.status === 'error') {
    return (
      <SafeAreaView style={styles.container}>
        <MessageView
          title="No paywall available"
          message={state.message}
          actionLabel="Retry"
          onAction={retryLoad}
          secondaryActionLabel="Go back"
          onSecondaryAction={close}
        />
      </SafeAreaView>
    );
  }

  const firstPackage = state.offering.availablePackages[0];
  const onSlideComplete = async () => {
    if (!firstPackage) return;
    setPurchasing(true);
    try {
      await purchase(firstPackage);
      close();
    } catch (error) {
      setPurchasing(false);
      if (!isPurchaseCancelled(error)) Alert.alert('Purchase failed', errorMessage(error));
    }
  };

  return (
    <View style={styles.container}>
      <RevenueCatUI.Paywall
        style={styles.container}
        options={{ offering: state.offering, displayCloseButton: true }}
        onDismiss={close}
        onPurchaseCompleted={close}
        onRestoreCompleted={({ customerInfo }: { customerInfo: CustomerInfo }) => {
          if (hasPremium(customerInfo)) close();
        }}
      />
      {firstPackage && (
        <SafeAreaView edges={['bottom']} style={styles.slider} pointerEvents="box-none">
          <SlideToUnlock
            label="Slide to subscribe"
            loadingLabel="Please wait a second.."
            loading={purchasing}
            onComplete={() => void onSlideComplete()}
          />
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  slider: { position: 'absolute', left: 20, right: 20, bottom: 60 },
});
