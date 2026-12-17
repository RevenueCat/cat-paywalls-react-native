import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createNavigationContainerRef,
  createNavigatorFactory,
  NavigationContainer,
  StackRouter,
  useNavigationBuilder,
} from '@react-navigation/native';
import { act, render, waitFor } from '@testing-library/react-native';
import { Fragment, useEffect, type ReactNode } from 'react';
import { Alert } from 'react-native';
import RevenueCatUI, { type CheckpointResult } from 'react-native-purchases-ui';

import { BookmarksProvider, useBookmarks } from '../../../core/data/BookmarksProvider';
import { assertPurchasesConfigured } from '../../../core/data/purchases';
import type { Article } from '../../../core/model/article';
import type { RootStackParamList } from '../../../core/navigation/routes';
import { useCheckpoints } from '../useCheckpoints';

jest.mock('react-native-purchases-ui', () => ({
  __esModule: true,
  default: { checkpoint: jest.fn() },
  // The real factory, so the expected wire format below does not come from this mock.
  CustomVariableValue: jest.requireActual('react-native-purchases-ui/lib/commonjs/customVariables')
    .CustomVariableValue,
}));
jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: {},
  LOG_LEVEL: { DEBUG: 'DEBUG' },
  PURCHASES_ERROR_CODE: { PURCHASE_CANCELLED_ERROR: '1' },
}));
jest.mock('../../../core/data/purchases', () => ({
  ...jest.requireActual('../../../core/data/purchases'),
  assertPurchasesConfigured: jest.fn(),
}));

// A real router and container with every route kept mounted, like the native stack.
function TestStack({
  children,
  initialRouteName,
}: {
  children: ReactNode;
  initialRouteName?: string;
}) {
  const { state, descriptors, NavigationContent } = useNavigationBuilder(StackRouter, {
    children,
    initialRouteName,
  });
  return (
    <NavigationContent>
      {state.routes.map((route) => (
        <Fragment key={route.key}>{descriptors[route.key].render()}</Fragment>
      ))}
    </NavigationContent>
  );
}
const Stack = createNavigatorFactory(TestStack)();
const EmptyScreen = () => null;

const checkpoint = jest.mocked(RevenueCatUI.checkpoint);
const article: Article = {
  title: 'Cat Titles',
  content: 'Cat Content',
  description: 'Cat description',
  author: 'Cat Author',
  date: 'Cat Date',
  cover: 'Cat Cover',
  premium: false,
};

function passed(premiumActive: boolean): CheckpointResult {
  const active = premiumActive ? { premium: { isActive: true } } : {};
  return { flow: null, customer: { entitlements: { active, all: active } } } as never;
}

/** Runs the onPassed callback the hook handed to the n-th checkpoint call. */
function pass(call: number, result: CheckpointResult) {
  checkpoint.mock.calls[call][1](result);
}

async function renderHome() {
  const navigationRef = createNavigationContainerRef<RootStackParamList>();
  const checkpointsRef: { current?: ReturnType<typeof useCheckpoints> } = {};
  const bookmarksRef: { current?: ReturnType<typeof useBookmarks> } = {};
  function Home() {
    const checkpoints = useCheckpoints();
    const bookmarks = useBookmarks();
    useEffect(() => {
      checkpointsRef.current = checkpoints;
      bookmarksRef.current = bookmarks;
    });
    return null;
  }
  await render(
    <BookmarksProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Article" component={EmptyScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </BookmarksProvider>,
  );
  return {
    checkpoints: () => checkpointsRef.current!,
    bookmarks: () => [...bookmarksRef.current!.bookmarkedTitles],
    routes: () => navigationRef.getRootState()?.routes.map((route) => route.name),
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  checkpoint.mockImplementation(() => jest.fn());
});

describe('article_opened', () => {
  it.each([true, false])('sends daily_limit_reached = %s', async (reached) => {
    const home = await renderHome();

    home.checkpoints().openArticle(article, reached);

    expect(checkpoint).toHaveBeenCalledTimes(1);
    expect(checkpoint).toHaveBeenCalledWith('article_opened', expect.any(Function), {
      customVariables: { daily_limit_reached: { type: 'boolean', value: reached } },
    });
  });

  it('opens the article only once the checkpoint passes', async () => {
    const home = await renderHome();

    home.checkpoints().openArticle(article, false);
    expect(home.routes()).toEqual(['Home']);

    // The dashboard decides who gets past; the app opens whatever passed.
    await act(() => pass(0, passed(false)));
    expect(home.routes()).toEqual(['Home', 'Article']);
  });

  it('pushes one article for a double tap whose checkpoints both pass', async () => {
    const home = await renderHome();

    home.checkpoints().openArticle(article, false);
    home.checkpoints().openArticle(article, false);
    await act(() => {
      pass(0, passed(false));
      pass(1, passed(false));
    });

    expect(home.routes()).toEqual(['Home', 'Article']);
  });
});

describe('bookmark_tapped', () => {
  it('bookmarks only when premium is active after the checkpoint', async () => {
    const home = await renderHome();

    home.checkpoints().toggleBookmark('A');
    expect(checkpoint).toHaveBeenCalledWith('bookmark_tapped', expect.any(Function), undefined);
    await act(async () => pass(0, passed(false)));
    expect(home.bookmarks()).toEqual([]);

    home.checkpoints().toggleBookmark('A');
    await act(async () => pass(1, passed(true)));
    await waitFor(() => expect(home.bookmarks()).toEqual(['A']));
  });

  it('keeps a double tap from cancelling itself', async () => {
    const home = await renderHome();

    home.checkpoints().toggleBookmark('A');
    home.checkpoints().toggleBookmark('A');
    await act(async () => {
      pass(0, passed(true));
      pass(1, passed(true));
    });

    await waitFor(() => expect(home.bookmarks()).toEqual(['A']));
    expect(JSON.parse((await AsyncStorage.getItem('bookmarked_articles'))!)).toEqual(['A']);
  });

  it('removes a bookmark tapped while bookmarked', async () => {
    const home = await renderHome();
    home.checkpoints().toggleBookmark('A');
    await act(async () => pass(0, passed(true)));
    await waitFor(() => expect(home.bookmarks()).toEqual(['A']));

    home.checkpoints().toggleBookmark('A');
    await act(async () => pass(1, passed(true)));

    await waitFor(() => expect(home.bookmarks()).toEqual([]));
  });
});

describe('when the checkpoint cannot start', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  it('names the missing API key instead of calling the SDK', async () => {
    jest.mocked(assertPurchasesConfigured).mockImplementationOnce(() => {
      throw new Error('RevenueCat is not configured.');
    });
    const home = await renderHome();

    home.checkpoints().openArticle(article, false);

    expect(checkpoint).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Checkpoint unavailable',
      'RevenueCat is not configured.',
    );
    expect(home.routes()).toEqual(['Home']);
  });

  it('shows the SDK error, for example in Expo Go', async () => {
    const message = '[RevenueCatUI] Checkpoints require a native iOS or Android development build.';
    checkpoint.mockImplementationOnce(() => {
      throw new Error(message);
    });
    const home = await renderHome();

    home.checkpoints().toggleBookmark('A');

    expect(Alert.alert).toHaveBeenCalledWith('Checkpoint unavailable', message);
  });
});
