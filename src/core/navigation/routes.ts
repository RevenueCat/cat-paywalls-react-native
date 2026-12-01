import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import type { Article } from '../model/article';

/** Mirrors the sibling samples' routes. The whole Article travels with the Article route. */
export type RootStackParamList = {
  Home: undefined;
  Article: { article: Article };
  Paywalls: undefined;
  Account: undefined;
  SubscriptionManagement: undefined;
  Bookmarks: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
