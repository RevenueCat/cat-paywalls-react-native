import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Article } from '../../model/article';
import { fixedColors, useCatColors } from '../theme';
import { PremiumPill } from './PremiumPill';

type Props = {
  article: Article;
  /** Whether the premium pill shows a lock (the viewer lacks the entitlement). */
  locked: boolean;
  onPress: () => void;
  bookmarked?: boolean;
  /** Omit to hide the bookmark button. */
  onToggleBookmark?: () => void;
};

export function ArticleCard({ article, locked, onPress, bookmarked, onToggleBookmark }: Props) {
  const colors = useCatColors();
  const premiumLabel = article.premium ? (locked ? ', Premium, locked' : ', Premium') : '';
  // The card and the bookmark button are siblings: an accessible parent would swallow the button,
  // leaving it unreachable for VoiceOver and TalkBack.
  return (
    <View style={styles.cell}>
      <View style={[styles.card, { backgroundColor: colors.backgroundLight }]}>
        <Pressable
          onPress={onPress}
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={`${article.title}${premiumLabel}`}
        >
          <Image
            source={article.cover}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />
          <View style={styles.titleBanner}>
            <Text style={styles.title}>{article.title}</Text>
          </View>
          {article.premium && (
            <View style={styles.pill}>
              <PremiumPill locked={locked} />
            </View>
          )}
        </Pressable>
        {onToggleBookmark && (
          <Pressable
            onPress={onToggleBookmark}
            style={styles.bookmark}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            <MaterialIcons
              name={bookmarked ? 'bookmark' : 'bookmark-border'}
              size={24}
              color={fixedColors.absoluteWhite}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // A fixed half-width cell keeps a lone last item card-sized in the 2-column grid.
  cell: { width: '50%', padding: 8 },
  card: { height: 300, borderRadius: 6, overflow: 'hidden' },
  titleBanner: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: fixedColors.scrim,
  },
  title: {
    color: fixedColors.absoluteWhite,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // End padding keeps the pill clear of the 48pt bookmark button.
  pill: { position: 'absolute', top: 12, left: 12, right: 48 },
  bookmark: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
