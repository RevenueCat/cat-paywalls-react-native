import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { Alert } from 'react-native';
import RevenueCatUI, {
  CustomVariableValue,
  type CheckpointParams,
  type CheckpointResult,
} from 'react-native-purchases-ui';

import { useBookmarks } from '../../core/data/BookmarksProvider';
import { assertPurchasesConfigured, errorMessage, hasPremium } from '../../core/data/purchases';
import type { Article } from '../../core/model/article';
import {
  CHECKPOINT_ARTICLE_OPENED,
  CHECKPOINT_BOOKMARK_TAPPED,
  DAILY_LIMIT_REACHED_VARIABLE,
} from '../../core/model/checkpoints';
import type { RootNavigation } from '../../core/navigation/routes';

type Checkpoints = {
  /** `article_opened`: opens the article once the reader may continue. */
  openArticle: (article: Article, dailyLimitReached: boolean) => void;
  /** `bookmark_tapped`: flips the bookmark if `premium` is active afterwards. */
  toggleBookmark: (title: string) => void;
};

/**
 * Starts a checkpoint with the SDK's default presenters. Targeting rules decide which Flow, if
 * any, shows first. Without a matching rule `onPassed` runs right away, once per call; backing out
 * of a hard paywall or an SDK error never calls it.
 */
function startCheckpoint(
  identifier: string,
  onPassed: (result: CheckpointResult) => void,
  params?: CheckpointParams,
): void {
  try {
    assertPurchasesConfigured();
    // The returned unregister function is not kept: both continuations stay correct when they run
    // late, and unregistering on unmount would drop a bookmark bought just before leaving the
    // article. A call that never passes keeps two small JS listeners until the next reload.
    RevenueCatUI.checkpoint(identifier, onPassed, params);
  } catch (error) {
    // Nothing was shown: no API key, Expo Go, or a build without the native module.
    Alert.alert('Checkpoint unavailable', errorMessage(error));
  }
}

/** The sample's two checkpoints, shared by Home and the article screen. */
export function useCheckpoints(): Checkpoints {
  const navigation = useNavigation<RootNavigation>();
  const { isBookmarked, setBookmarked } = useBookmarks();

  return useMemo(
    () => ({
      openArticle: (article, dailyLimitReached) =>
        startCheckpoint(
          CHECKPOINT_ARTICLE_OPENED,
          () => {
            // A double tap passes twice; only the pass that still finds this screen on top pushes.
            if (navigation.isFocused()) navigation.push('Article', { article });
          },
          {
            customVariables: {
              [DAILY_LIMIT_REACHED_VARIABLE]: CustomVariableValue.boolean(dailyLimitReached),
            },
          },
        ),
      toggleBookmark: (title) => {
        // The target is fixed at tap time, so two passes of a double tap cannot cancel out.
        const bookmarked = !isBookmarked(title);
        startCheckpoint(CHECKPOINT_BOOKMARK_TAPPED, ({ customer }) => {
          // Bookmarks stay premium-only even when the dashboard serves a soft paywall or no rule.
          if (hasPremium(customer)) void setBookmarked(title, bookmarked);
        });
      },
    }),
    [navigation, isBookmarked, setBookmarked],
  );
}
