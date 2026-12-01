import { StyleSheet, Text, View } from 'react-native';

import { DAILY_FREE_ARTICLE_LIMIT } from '../../model/articleAccess';
import { fixedColors, useCatColors } from '../theme';

export function quotaBannerText(count: number, limit: number = DAILY_FREE_ARTICLE_LIMIT): string {
  return count >= limit
    ? 'Daily limit reached · Subscribe for unlimited access'
    : `${count} / ${limit} free articles read today`;
}

export function QuotaBanner({ count }: { count: number }) {
  const colors = useCatColors();
  const reached = count >= DAILY_FREE_ARTICLE_LIMIT;
  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: reached ? fixedColors.limitBackground : fixedColors.primaryTint },
      ]}
    >
      <Text style={[styles.text, reached ? styles.reached : { color: colors.black }]}>
        {quotaBannerText(count)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: 16, paddingVertical: 8 },
  text: { fontSize: 13 },
  reached: { color: fixedColors.limitText, fontWeight: '600' },
});
