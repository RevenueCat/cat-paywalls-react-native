import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ArticlesProvider } from './core/data/ArticlesProvider';
import { BookmarksProvider } from './core/data/BookmarksProvider';
import { EntitlementProvider } from './core/data/EntitlementProvider';
import { configurePurchases } from './core/data/purchases';
import { ReadingTrackerProvider } from './core/data/ReadingTrackerProvider';
import { useNavigationTheme } from './core/designsystem/theme';
import { RootNavigator } from './core/navigation/RootNavigator';

// Configure RevenueCat once, before any screen reads entitlements.
configurePurchases();

export default function App() {
  const navigationTheme = useNavigationTheme();
  return (
    <SafeAreaProvider>
      <EntitlementProvider>
        <ReadingTrackerProvider>
          <BookmarksProvider>
            <ArticlesProvider>
              <NavigationContainer theme={navigationTheme}>
                <RootNavigator />
              </NavigationContainer>
              <StatusBar style="light" />
            </ArticlesProvider>
          </BookmarksProvider>
        </ReadingTrackerProvider>
      </EntitlementProvider>
    </SafeAreaProvider>
  );
}
