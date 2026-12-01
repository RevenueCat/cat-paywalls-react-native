import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

import {
  errorMessage,
  fetchCurrentOffering,
  isPurchaseCancelled,
  purchase,
} from '../../core/data/purchases';
import { PrimaryButton } from '../../core/designsystem/components/StatusViews';
import { useCatColors } from '../../core/designsystem/theme';

type Props = { visible: boolean; onClose: () => void };

/** Offered once per article screen, right after the reader hits today's free limit. */
export function PromoSheet({ visible, onClose }: Props) {
  const colors = useCatColors();
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    if (!visible || offering) return;
    fetchCurrentOffering().then(setOffering, (error) => setLoadError(errorMessage(error)));
  }, [visible, offering]);

  const onPurchase = async (aPackage: PurchasesPackage) => {
    setPurchasing(true);
    try {
      await purchase(aPackage);
      onClose();
    } catch (error) {
      if (!isPurchaseCancelled(error)) Alert.alert('Purchase failed', errorMessage(error));
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Dismiss" />
      <View style={[styles.sheet, { backgroundColor: colors.backgroundDark }]}>
        <Text style={[styles.title, { color: colors.black }]}>You&apos;re on a roll! 🎉</Text>
        <Text style={[styles.body, { color: colors.white70 }]}>
          You&apos;ve read 3 articles today. Unlock unlimited reading with a subscription.
        </Text>
        {offering ? (
          offering.availablePackages.map((aPackage) => (
            <PrimaryButton
              key={aPackage.identifier}
              label={`${aPackage.product.title} · ${aPackage.product.priceString}`}
              onPress={() => void onPurchase(aPackage)}
              disabled={purchasing}
            />
          ))
        ) : loadError ? (
          <Text style={[styles.body, { color: colors.white70 }]}>{loadError}</Text>
        ) : (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        )}
        <Pressable onPress={onClose} style={styles.later} accessibilityRole="button">
          <Text style={[styles.laterLabel, { color: colors.primary }]}>Maybe later</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  title: { fontSize: 24, textAlign: 'center' },
  body: { fontSize: 14, textAlign: 'center', marginTop: 8 },
  loading: { marginTop: 24 },
  later: { alignSelf: 'center', marginTop: 16, padding: 8 },
  laterLabel: { fontSize: 14, fontWeight: '600' },
});
