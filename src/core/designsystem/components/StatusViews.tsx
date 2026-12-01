import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fixedColors, useCatColors } from '../theme';

export function CatProgress() {
  const colors = useCatColors();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

type MessageViewProps = {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
};

/** Centered title + message, used for empty and error states. */
export function MessageView({
  title,
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: MessageViewProps) {
  const colors = useCatColors();
  return (
    <View style={styles.center}>
      <Text style={[styles.title, { color: colors.black }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.white70 }]}>{message}</Text> : null}
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} /> : null}
      {secondaryActionLabel && onSecondaryAction ? (
        <Pressable onPress={onSecondaryAction} style={styles.secondary} accessibilityRole="button">
          <Text style={[styles.secondaryLabel, { color: colors.primary }]}>
            {secondaryActionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const colors = useCatColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.primary, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

/** Persistent notice for a missing RevenueCat API key, so a blank paywall is never a mystery. */
export function ConfigurationBanner({ message }: { message: string }) {
  return (
    <View style={styles.configBanner}>
      <Text style={styles.configText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  message: { fontSize: 14, marginTop: 8, textAlign: 'center' },
  button: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
  },
  secondary: { marginTop: 12, padding: 8 },
  secondaryLabel: { fontSize: 14, fontWeight: '600' },
  buttonLabel: { color: fixedColors.absoluteWhite, fontSize: 16, fontWeight: 'bold' },
  configBanner: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: fixedColors.error },
  configText: { color: fixedColors.absoluteWhite, fontSize: 13, fontWeight: '600' },
});
