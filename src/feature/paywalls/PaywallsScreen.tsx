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
import {
  SlideToUnlock,
  type HintTexts,
  type SlideState,
} from '../../core/designsystem/components/SlideToUnlock';
import { CatProgress, MessageView } from '../../core/designsystem/components/StatusViews';
import type { ScreenProps } from '../../core/navigation/routes';

type OfferingState =
  | { status: 'loading' }
  | { status: 'ready'; offering: PurchasesOffering }
  | { status: 'error'; message: string };

const HINT_TEXTS: HintTexts = {
  idle: 'Slide to subscribe',
  loading: 'Please wait a second..',
  success: 'Subscribed',
  error: 'Purchase failed',
};

/** How long the success state stays on screen before the paywall closes. */
const SUCCESS_DISPLAY_MS = 800;

/**
 * The daily-limit paywall: the server-driven paywall embedded full screen, plus a custom
 * slide-to-subscribe control that buys the current offering's first package directly.
 * Embedded paywalls do not show exit offers; premium-only articles use presentPaywall instead.
 */
export function PaywallsScreen({ navigation }: ScreenProps<'Paywalls'>) {
  const [state, setState] = useState<OfferingState>({ status: 'loading' });
  const [slideState, setSlideState] = useState<SlideState>('idle');
  const closed = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // A pending close must not fire after the screen is gone, or it would pop the screen below.
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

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
  const onSlideCompleted = async () => {
    if (!firstPackage) return;
    setSlideState('loading');
    try {
      await purchase(firstPackage);
      setSlideState('success');
      closeTimer.current = setTimeout(close, SUCCESS_DISPLAY_MS);
    } catch (error) {
      if (isPurchaseCancelled(error)) {
        setSlideState('idle');
        return;
      }
      setSlideState('error');
      Alert.alert('Purchase failed', errorMessage(error), [
        { text: 'OK', onPress: () => setSlideState('idle') },
      ]);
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
            state={slideState}
            hintTexts={HINT_TEXTS}
            onSlideCompleted={() => void onSlideCompleted()}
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
