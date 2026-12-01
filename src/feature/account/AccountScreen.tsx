import { useHeaderHeight } from '@react-navigation/elements';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput } from 'react-native';
import Purchases from 'react-native-purchases';
import RevenueCatUI from 'react-native-purchases-ui';

import {
  MISSING_API_KEY_MESSAGE,
  errorMessage,
  isPurchasesConfigured,
} from '../../core/data/purchases';
import { HeaderIconButton } from '../../core/designsystem/components/HeaderIconButton';
import {
  CatProgress,
  MessageView,
  PrimaryButton,
} from '../../core/designsystem/components/StatusViews';
import { useCatColors } from '../../core/designsystem/theme';
import type { ScreenProps } from '../../core/navigation/routes';

/** Anonymous users sign in here; identified users get the RevenueCat Customer Center. */
export function AccountScreen({ navigation }: ScreenProps<'Account'>) {
  const colors = useCatColors();
  const headerHeight = useHeaderHeight();
  const [isAnonymous, setIsAnonymous] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [userId, setUserId] = useState('');

  useEffect(() => {
    if (!isPurchasesConfigured()) return;
    Purchases.isAnonymous().then(setIsAnonymous, (error) => {
      Alert.alert('Something went wrong', errorMessage(error));
      setIsAnonymous(true);
    });
  }, []);

  const logOut = useCallback(async () => {
    setBusy(true);
    try {
      await Purchases.logOut();
      setIsAnonymous(await Purchases.isAnonymous());
    } catch {
      Alert.alert('Logout failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }, []);

  useLayoutEffect(() => {
    const identified = isAnonymous === false;
    navigation.setOptions({
      title: identified ? 'Account' : 'Sign In',
      // Hidden while a login or logout is in flight, so a second tap cannot start another one.
      headerRight:
        identified && !busy
          ? () => <HeaderIconButton icon="logout" label="Log Out" onPress={() => void logOut()} />
          : undefined,
    });
  }, [navigation, isAnonymous, busy, logOut]);

  const logIn = async () => {
    const trimmed = userId.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await Purchases.logIn(trimmed);
      setIsAnonymous(await Purchases.isAnonymous());
      setUserId('');
    } catch {
      Alert.alert('Login failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!isPurchasesConfigured()) {
    return <MessageView title="RevenueCat is not configured" message={MISSING_API_KEY_MESSAGE} />;
  }
  if (busy || isAnonymous === null) return <CatProgress />;
  if (!isAnonymous) {
    return (
      // Pushed on the stack, which already has a back button.
      <RevenueCatUI.CustomerCenterView
        style={styles.fill}
        shouldShowCloseButton={false}
        onDismiss={() => navigation.goBack()}
      />
    );
  }

  return (
    // iOS does not resize the window for the keyboard, which would hide the Log In button.
    <KeyboardAvoidingView
      style={styles.form}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <Text style={[styles.intro, { color: colors.black }]}>
        Sign in to sync your subscription across devices.
      </Text>
      <TextInput
        value={userId}
        onChangeText={setUserId}
        placeholder="User ID or Email"
        placeholderTextColor={colors.white56}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={() => void logIn()}
        style={[styles.input, { color: colors.black, borderColor: colors.white56 }]}
        accessibilityLabel="User ID or Email"
      />
      <PrimaryButton label="Log In" onPress={() => void logIn()} disabled={!userId.trim()} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  form: { flex: 1, justifyContent: 'center', padding: 24 },
  intro: { fontSize: 16 },
  input: {
    marginTop: 24,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
});
