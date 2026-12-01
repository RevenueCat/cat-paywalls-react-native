import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useBookmarks } from '../../core/data/BookmarksProvider';
import { useEntitlement } from '../../core/data/EntitlementProvider';
import { useReadingTracker } from '../../core/data/ReadingTrackerProvider';
import { HeaderIconButton } from '../../core/designsystem/components/HeaderIconButton';
import { PrimaryButton } from '../../core/designsystem/components/StatusViews';
import { useCatColors } from '../../core/designsystem/theme';
import { DAILY_FREE_ARTICLE_LIMIT } from '../../core/model/articleAccess';
import type { ScreenProps } from '../../core/navigation/routes';
import { PromoSheet } from './PromoSheet';

export function ArticleScreen({ navigation, route }: ScreenProps<'Article'>) {
  const { article } = route.params;
  const colors = useCatColors();
  const { isPremium, isReady } = useEntitlement();
  const { todayReadCount, recordRead } = useReadingTracker();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const [promoVisible, setPromoVisible] = useState(false);
  const recorded = useRef(false);
  const bookmarked = isBookmarked(article.title);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: article.title,
      headerRight: () => (
        <HeaderIconButton
          icon={bookmarked ? 'bookmark' : 'bookmark-border'}
          label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          onPress={() => {
            // Bookmarking is a premium feature.
            if (isPremium) void toggleBookmark(article.title);
            else navigation.push('Paywalls');
          }}
        />
      ),
    });
  }, [navigation, article.title, bookmarked, isPremium, toggleBookmark]);

  // Wait for the entitlement so a subscriber's read never counts against a quota they do not have.
  useEffect(() => {
    if (!isReady || recorded.current) return;
    recorded.current = true;
    if (isPremium) return;
    void recordRead(article.title).then((count) => {
      if (count === DAILY_FREE_ARTICLE_LIMIT) setPromoVisible(true);
    });
  }, [isReady, isPremium, article.title, recordRead]);

  const limitExceeded = !isPremium && todayReadCount > DAILY_FREE_ARTICLE_LIMIT;

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Image source={article.cover} style={styles.cover} contentFit="cover" transition={300} />
      {limitExceeded ? (
        <View style={styles.limit}>
          <Text style={[styles.limitTitle, { color: colors.black }]}>Daily limit reached</Text>
          <Text style={[styles.limitBody, { color: colors.black }]}>
            You&apos;ve used all 3 free articles for today. Subscribe for unlimited access.
          </Text>
          <PrimaryButton label="Join Cat Articles" onPress={() => navigation.push('Paywalls')} />
        </View>
      ) : (
        <>
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.black }]}>{article.title}</Text>
            <Text style={[styles.byline, { color: colors.white70 }]}>
              {article.author} • {article.date}
            </Text>
            <Text style={[styles.content, { color: colors.black }]}>{article.content}</Text>
            {!isPremium && (
              <LinearGradient
                pointerEvents="none"
                colors={['transparent', colors.background]}
                locations={[0.45, 1]}
                style={StyleSheet.absoluteFill}
              />
            )}
          </View>
          {!isPremium && (
            <View style={styles.join}>
              <Text style={[styles.joinTitle, { color: colors.black }]}>
                Read best articles from industry leaders by subscribing Cat Articles 😻
              </Text>
              <Text style={[styles.joinBody, { color: colors.black }]}>
                This article is available to members only.{'\n'}Unlock it to access exclusive member
                benefits.
              </Text>
              <PrimaryButton
                label="Join Cat Articles"
                onPress={() => navigation.push('Paywalls')}
              />
            </View>
          )}
        </>
      )}
      <PromoSheet visible={promoVisible} onClose={() => setPromoVisible(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 80 },
  cover: { width: '100%', height: 460 },
  body: { padding: 12 },
  title: { fontSize: 28, fontWeight: 'bold' },
  byline: { fontSize: 14, marginTop: 4 },
  content: { fontSize: 18, lineHeight: 26, marginTop: 16 },
  join: { paddingHorizontal: 28, paddingVertical: 24, alignItems: 'center' },
  joinTitle: { fontSize: 20, fontWeight: '500', textAlign: 'center' },
  joinBody: { fontSize: 16, textAlign: 'center', marginTop: 16 },
  limit: { paddingHorizontal: 28, paddingVertical: 48, alignItems: 'center' },
  limitTitle: { fontSize: 22, fontWeight: 'bold' },
  limitBody: { fontSize: 16, textAlign: 'center', marginTop: 12 },
});
