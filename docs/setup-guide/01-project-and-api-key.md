# 1. Project and API keys

## Goal

Create a RevenueCat project with the apps for this sample, and put their public API keys in `.env.local`.

## Choose a store

|             | Test Store (recommended)                                                                     | App Store and Google Play                                                  |
| ----------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Store setup | None. Every project comes with a Test Store.                                                 | An App Store app and a Google Play app, each with products and credentials |
| Purchases   | A RevenueCat dialog simulates the purchase. No real money.                                   | StoreKit sandbox and Google Play license testing                           |
| Keys        | One `test_` key, used for both platforms                                                     | An `appl_` key for iOS and a `goog_` key for Android                       |
| Builds      | Debug builds only. The SDK crashes on purpose in a release build that uses a Test Store key. | Any build                                                                  |

Never submit an app configured with a Test Store key.

## Steps

### Create the project

1. Sign in to the [RevenueCat dashboard](https://app.revenuecat.com).
2. Open the project switcher in the top left corner and click **Create new project**. Give it a name, for example `Cat Articles`.

### Option A: Test Store

3. In the sidebar, open **Apps**.
4. Copy the Test Store API key. It starts with `test_`. On a project with no store apps yet, the key sits under **Get started with a Test Store**. Once the project has store apps, it moves to the **Test configuration** section below the app list.
   - If you see a **New test store** button instead of a key, click it first. A new project normally has a Test Store already.
   - The same key is also listed on the **API keys** page.

### Option B: App Store and Google Play

3. In the sidebar, open **Apps**, click **New app** (**New app configuration** on a project with no store apps yet), then choose **App Store**. Enter the **App name** and the **App Bundle ID**, plus the shared secret and the In-App Purchase Key from App Store Connect.
4. Click **New app** again and choose **Google Play Store**. Enter the **App name**, the **Google Play package name** and the service credentials JSON. See [Connect apps and web providers](https://www.revenuecat.com/docs/projects/connect-a-store) for where to find each value.
5. In the sidebar, open **API keys**. Under **SDK API keys**, copy the `appl_` key of the App Store app and the `goog_` key of the Google Play app.
6. In `app.json`, change `ios.bundleIdentifier` and `android.package` to the bundle ID and package name you entered.

### Put the keys in the project

7. Copy the example file. `.env.local` is gitignored.

   ```bash
   cp .env.example .env.local
   ```

8. Fill in both keys. With the Test Store, use the same `test_` key twice:

   ```bash
   EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=test_YOUR_TEST_STORE_KEY
   EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=test_YOUR_TEST_STORE_KEY
   ```

9. Install the dependencies and run a development build:

   ```bash
   npm install
   npx expo run:ios
   npx expo run:android
   ```

   If Metro was already running, restart it with `npx expo start --clear` so it reads the new values.

## Where this lives in the code

- `.env.example`: the two variable names, with empty values.
- `src/core/data/purchases.ts`: `IOS_API_KEY` and `ANDROID_API_KEY` read `process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY` and `process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`. `configurePurchases()` picks the key for the current platform and calls `Purchases.configure({ apiKey, appUserID: null, diagnosticsEnabled: true })` with debug logging on.
- `app.json`: `ios.bundleIdentifier` and `android.package`, both `com.revenuecat.catpaywalls.reactnative`.

## Check it works

1. Launch the app. Without a key, a red banner on Home names the missing variable. With a key, the banner is gone.
2. Home shows the article grid and the banner `0 / 3 free articles read today`. The articles load from a public gist, so they appear even without a key.
3. The native logs (the Xcode console or Logcat) show the RevenueCat debug log. Check them for API key errors.
4. Tap a free article. It opens: with no Targeting rules, the `article_opened` Checkpoint passes straight through. A "Checkpoint unavailable" alert means the key is missing or the app runs in Expo Go. Another error dialog with nothing opening means the SDK could not fetch its configuration: check the key and the network, then relaunch.

Until you finish chapter 3, the paywall screens show an error because the project has no offering yet. That is expected.
