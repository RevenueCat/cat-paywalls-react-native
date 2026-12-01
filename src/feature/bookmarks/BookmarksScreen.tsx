import { FlatList, StyleSheet } from 'react-native';

import { useArticles } from '../../core/data/ArticlesProvider';
import { useBookmarks } from '../../core/data/BookmarksProvider';
import { useEntitlement } from '../../core/data/EntitlementProvider';
import { ArticleCard } from '../../core/designsystem/components/ArticleCard';
import { MessageView } from '../../core/designsystem/components/StatusViews';
import type { Article } from '../../core/model/article';
import { requiresPremiumPaywall } from '../../core/model/articleAccess';
import type { ScreenProps } from '../../core/navigation/routes';
import { usePremiumArticlePaywall } from '../paywalls/usePremiumArticlePaywall';

export function BookmarksScreen({ navigation }: ScreenProps<'Bookmarks'>) {
  const { state, reload } = useArticles();
  const { bookmarkedTitles } = useBookmarks();
  const { isPremium } = useEntitlement();
  const openPremiumPaywall = usePremiumArticlePaywall();

  if (state.status === 'loading') return <MessageView title="Loading bookmarks..." />;
  if (state.status === 'error') {
    return (
      <MessageView
        title="Couldn’t load articles"
        message={state.message}
        actionLabel="Retry"
        onAction={reload}
      />
    );
  }

  const bookmarks = state.articles.filter((article) => bookmarkedTitles.has(article.title));
  if (bookmarks.length === 0) {
    return (
      <MessageView
        title="No bookmarks yet"
        message="Bookmark your favourite articles to read them later."
      />
    );
  }

  // Bookmarks skip the daily quota; premium-only articles still need the entitlement.
  const onPress = (article: Article) => {
    if (requiresPremiumPaywall(article, isPremium)) void openPremiumPaywall(article);
    else navigation.push('Article', { article });
  };

  return (
    <FlatList
      data={bookmarks}
      keyExtractor={(article) => article.title}
      numColumns={2}
      contentContainerStyle={styles.grid}
      renderItem={({ item }) => (
        <ArticleCard article={item} locked={!isPremium} onPress={() => onPress(item)} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  grid: { padding: 6 },
});
