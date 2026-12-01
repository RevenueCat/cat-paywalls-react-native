import { useLayoutEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { useArticles } from '../../core/data/ArticlesProvider';
import { useBookmarks } from '../../core/data/BookmarksProvider';
import { useEntitlement } from '../../core/data/EntitlementProvider';
import { MISSING_API_KEY_MESSAGE, isPurchasesConfigured } from '../../core/data/purchases';
import { useReadingTracker } from '../../core/data/ReadingTrackerProvider';
import { ArticleCard } from '../../core/designsystem/components/ArticleCard';
import { HeaderIconButton } from '../../core/designsystem/components/HeaderIconButton';
import { QuotaBanner } from '../../core/designsystem/components/QuotaBanner';
import {
  CatProgress,
  ConfigurationBanner,
  MessageView,
} from '../../core/designsystem/components/StatusViews';
import type { Article } from '../../core/model/article';
import { resolveArticleAccess } from '../../core/model/articleAccess';
import type { ScreenProps } from '../../core/navigation/routes';
import { usePremiumArticlePaywall } from '../paywalls/usePremiumArticlePaywall';

export function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const { state, reload } = useArticles();
  const { isPremium, isReady } = useEntitlement();
  const { todayReadCount } = useReadingTracker();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const openPremiumPaywall = usePremiumArticlePaywall();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.actions}>
          <HeaderIconButton
            icon="bookmark"
            label="Bookmarks"
            onPress={() => navigation.push('Bookmarks')}
          />
          <HeaderIconButton
            icon="credit-card"
            label="Subscriptions"
            onPress={() => navigation.push('SubscriptionManagement')}
          />
          <HeaderIconButton
            icon="account-circle"
            label="Account"
            onPress={() => navigation.push('Account')}
          />
        </View>
      ),
    });
  }, [navigation]);

  const onArticlePress = (article: Article) => {
    switch (resolveArticleAccess(article, isPremium, todayReadCount)) {
      case 'open':
        navigation.push('Article', { article });
        break;
      case 'premiumPaywall':
        void openPremiumPaywall(article);
        break;
      case 'dailyLimitPaywall':
        navigation.push('Paywalls');
        break;
    }
  };

  // Bookmarking is a premium feature.
  const onToggleBookmark = (article: Article) => {
    if (isPremium) void toggleBookmark(article.title);
    else navigation.push('Paywalls');
  };

  return (
    <View style={styles.container}>
      {!isPurchasesConfigured() && <ConfigurationBanner message={MISSING_API_KEY_MESSAGE} />}
      {isReady && !isPremium && <QuotaBanner count={todayReadCount} />}
      {state.status === 'loading' && <CatProgress />}
      {state.status === 'error' && (
        <MessageView
          title="Couldn’t load articles"
          message={state.message}
          actionLabel="Retry"
          onAction={reload}
        />
      )}
      {state.status === 'success' && (
        <FlatList
          data={state.articles}
          keyExtractor={(article) => article.title}
          numColumns={2}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <ArticleCard
              article={item}
              locked={!isPremium}
              bookmarked={isBookmarked(item.title)}
              onPress={() => onArticlePress(item)}
              onToggleBookmark={() => onToggleBookmark(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  actions: { flexDirection: 'row', gap: 12 },
  grid: { padding: 6 },
});
