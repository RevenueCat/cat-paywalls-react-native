import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { fixedColors } from '../theme';

export function PremiumPill({ locked }: { locked: boolean }) {
  return (
    <View
      style={styles.pill}
      accessible
      accessibilityLabel={locked ? 'Premium, locked' : 'Premium'}
    >
      {locked && <MaterialIcons name="lock" size={12} color={fixedColors.absoluteWhite} />}
      <Text style={styles.label} numberOfLines={1}>
        Premium
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: fixedColors.scrim,
  },
  label: { color: fixedColors.absoluteWhite, fontSize: 11, fontWeight: 'bold' },
});
