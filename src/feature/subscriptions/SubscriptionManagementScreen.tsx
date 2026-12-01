import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { PurchasesOffering } from 'react-native-purchases';

import { useEntitlement } from '../../core/data/EntitlementProvider';
import {
  MISSING_API_KEY_MESSAGE,
  errorMessage,
  fetchCurrentOffering,
  isPurchasesConfigured,
} from '../../core/data/purchases';
import {
  CatProgress,
  MessageView,
  PrimaryButton,
} from '../../core/designsystem/components/StatusViews';
import { fixedColors, useCatColors } from '../../core/designsystem/theme';
import type { ScreenProps } from '../../core/navigation/routes';
import { summarizeSubscription } from './subscriptionSummary';

type OfferingState =
  | { status: 'loading' }
  | { status: 'ready'; offering: PurchasesOffering }
  | { status: 'error'; message: string };

export function SubscriptionManagementScreen({
  navigation,
}: ScreenProps<'SubscriptionManagement'>) {
  const colors = useCatColors();
  const { customerInfo, isReady, error, refresh } = useEntitlement();
  const [offeringState, setOfferingState] = useState<OfferingState>({ status: 'loading' });

  const loadOffering = useCallback(() => {
    fetchCurrentOffering().then(
      (offering) => setOfferingState({ status: 'ready', offering }),
      (e) => setOfferingState({ status: 'error', message: errorMessage(e) }),
    );
  }, []);

  useEffect(loadOffering, [loadOffering]);

  const retryLoadOffering = () => {
    setOfferingState({ status: 'loading' });
    loadOffering();
  };

  if (!isPurchasesConfigured()) {
    return <MessageView title="RevenueCat is not configured" message={MISSING_API_KEY_MESSAGE} />;
  }
  if (!isReady) return <CatProgress />;
  if (!customerInfo) {
    return (
      <MessageView
        title="Failed to load customer information"
        message={error ?? undefined}
        actionLabel="Retry"
        onAction={() => void refresh()}
      />
    );
  }

  const summary = summarizeSubscription(customerInfo);
  const textColor = { color: colors.black };
  const cardColor = { backgroundColor: colors.backgroundDark };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={[styles.heading, textColor]}>Current Plan</Text>
      <View
        style={[
          styles.planCard,
          { backgroundColor: summary.isPremium ? fixedColors.goldTint : fixedColors.lightGrayTint },
        ]}
      >
        <View style={styles.row}>
          {summary.isPremium && <MaterialIcons name="star" size={28} color={fixedColors.gold} />}
          <Text style={[styles.planTitle, textColor]}>
            {summary.isPremium ? 'Premium Plan' : 'Free Plan'}
          </Text>
        </View>
        {summary.isPremium ? (
          <>
            <Text style={styles.active}>Status: Active</Text>
            {summary.nextBillingDate && (
              <Text style={[styles.detail, textColor]}>
                Next billing date: {summary.nextBillingDate}
              </Text>
            )}
            <Text style={styles.caption}>Product: {summary.productIdentifier}</Text>
          </>
        ) : (
          <>
            <Text style={[styles.detail, textColor]}>You are currently on the free plan</Text>
            <Text style={styles.caption}>Upgrade to unlock all premium features</Text>
          </>
        )}
      </View>

      {summary.isPremium && summary.activeSubscriptions.length > 0 && (
        <Section title="Active Subscriptions" textColor={colors.black}>
          {summary.activeSubscriptions.map((productId) => (
            <View key={productId} style={[styles.card, cardColor]}>
              <View style={styles.row}>
                <MaterialIcons name="check-circle" size={20} color={fixedColors.green} />
                <Text style={[styles.productId, textColor]}>{productId}</Text>
              </View>
              <Text style={styles.activeSmall}>Status: Active</Text>
            </View>
          ))}
        </Section>
      )}

      <Section
        title={summary.isPremium ? 'Switch Plans' : 'Available Plans'}
        textColor={colors.black}
      >
        {offeringState.status === 'loading' && <CatProgress />}
        {offeringState.status === 'error' && (
          <Text style={styles.error} onPress={retryLoadOffering} accessibilityRole="button">
            {offeringState.message} · Tap to retry
          </Text>
        )}
        {offeringState.status === 'ready' &&
          offeringState.offering.availablePackages.map((aPackage) => {
            const isCurrent =
              summary.isPremium &&
              summary.activeSubscriptions.includes(aPackage.product.identifier);
            return (
              <View
                key={aPackage.identifier}
                style={[
                  styles.card,
                  isCurrent ? { backgroundColor: fixedColors.greenTint } : cardColor,
                ]}
              >
                <Text style={[styles.packageTitle, textColor]}>
                  {aPackage.product.title || aPackage.identifier}
                </Text>
                {aPackage.product.description ? (
                  <Text style={styles.caption}>{aPackage.product.description}</Text>
                ) : null}
                <Text style={[styles.price, { color: colors.primary }]}>
                  {aPackage.product.priceString}
                </Text>
                <PrimaryButton
                  label={isCurrent ? 'Current Plan' : 'Select Plan'}
                  disabled={isCurrent}
                  onPress={() => navigation.push('Paywalls')}
                />
              </View>
            );
          })}
      </Section>

      <Section title="Subscription History" textColor={colors.black}>
        <View style={[styles.card, cardColor]}>
          <Text style={styles.caption}>Member since</Text>
          <Text style={[styles.value, textColor]}>{summary.memberSince}</Text>
          <Text style={[styles.caption, styles.spaced]}>User ID</Text>
          <Text style={[styles.value, textColor]}>{summary.userId}</Text>
        </View>
      </Section>
    </ScrollView>
  );
}

function Section({
  title,
  textColor,
  children,
}: {
  title: string;
  textColor: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: textColor }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  section: { marginTop: 24 },
  heading: { fontSize: 20, fontWeight: 'bold', paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planCard: { borderRadius: 16, padding: 20, gap: 6 },
  planTitle: { fontSize: 22, fontWeight: 'bold' },
  active: { fontSize: 14, fontWeight: '500', color: fixedColors.green },
  activeSmall: { fontSize: 12, color: fixedColors.green, marginTop: 4 },
  detail: { fontSize: 14 },
  caption: { fontSize: 12, color: fixedColors.gray },
  card: { borderRadius: 12, padding: 16, marginTop: 8 },
  productId: { fontSize: 16, fontWeight: '500', flexShrink: 1 },
  packageTitle: { fontSize: 18, fontWeight: 'bold' },
  price: { fontSize: 20, fontWeight: 'bold', marginTop: 8 },
  value: { fontSize: 16, fontWeight: '500', marginTop: 2 },
  spaced: { marginTop: 12 },
  error: { fontSize: 14, color: fixedColors.error },
});
