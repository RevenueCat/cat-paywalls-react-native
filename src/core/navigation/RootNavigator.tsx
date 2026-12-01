import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AccountScreen } from '../../feature/account/AccountScreen';
import { ArticleScreen } from '../../feature/article/ArticleScreen';
import { BookmarksScreen } from '../../feature/bookmarks/BookmarksScreen';
import { HomeScreen } from '../../feature/home/HomeScreen';
import { PaywallsScreen } from '../../feature/paywalls/PaywallsScreen';
import { SubscriptionManagementScreen } from '../../feature/subscriptions/SubscriptionManagementScreen';
import { fixedColors, useCatColors } from '../designsystem/theme';
import type { RootStackParamList } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const colors = useCatColors();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: fixedColors.absoluteWhite,
        headerTitleStyle: { fontSize: 18, fontWeight: 'bold' },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Cat Articles' }} />
      <Stack.Screen name="Article" component={ArticleScreen} />
      <Stack.Screen
        name="Paywalls"
        component={PaywallsScreen}
        // iOS 26 pops a stack screen on a rightward swipe anywhere, which would steal the
        // slide-to-subscribe gesture. The paywall's own close button dismisses the screen.
        options={{ headerShown: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen name="Account" component={AccountScreen} options={{ title: 'Sign In' }} />
      <Stack.Screen
        name="SubscriptionManagement"
        component={SubscriptionManagementScreen}
        options={{ title: 'Manage Subscription' }}
      />
      <Stack.Screen name="Bookmarks" component={BookmarksScreen} options={{ title: 'Bookmarks' }} />
    </Stack.Navigator>
  );
}
