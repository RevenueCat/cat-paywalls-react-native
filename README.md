<h1 align="center">Cat Paywall React Native</h1>

<p align="center">
  <a href="https://opensource.org/licenses/Apache-2.0"><img alt="License" src="https://img.shields.io/badge/License-Apache%202.0-blue.svg"/></a>
  <img alt="Expo SDK" src="https://img.shields.io/badge/Expo%20SDK-58-000020.svg?style=flat"/>
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB.svg?style=flat"/>
  <a href="https://github.com/RevenueCat/cat-paywalls-react-native/actions/workflows/build.yml"><img alt="Build" src="https://github.com/RevenueCat/cat-paywalls-react-native/actions/workflows/build.yml/badge.svg"/></a>
</p>

🐈 **Cat Paywall React Native** is the React Native counterpart of [Cat Paywall Compose](https://github.com/RevenueCat/cat-paywall-compose) (Android), [Cat Paywall SwiftUI](https://github.com/RevenueCat/cat-paywall-swiftui) (iOS) and [Cat Paywall KMP](https://github.com/RevenueCat/cat-paywall-kmp). It shows you how to build in-app subscriptions and server-driven paywalls for the App Store and Google Play from one TypeScript codebase, using [RevenueCat's React Native SDK (`react-native-purchases`)](https://github.com/RevenueCat/react-native-purchases) on [Expo](https://expo.dev).

It is a port of the same **"Cat Articles"** demo: read cat articles, with **3 free articles per day** for non-subscribers and the `premium` entitlement unlocking unlimited reading, premium-only articles and bookmarks.

The purpose of this repository is to demonstrate the following:

- In-app purchases (subscriptions) on iOS and Android via RevenueCat.
- A **server-driven paywall** built with RevenueCat's Paywall Editor, both embedded (`<RevenueCatUI.Paywall>`) and presented (`RevenueCatUI.presentPaywall()`), plus a custom **slide-to-subscribe** purchase flow with the idle, loading, success and error states of RevenueCat's [slide-to-unlock](https://github.com/RevenueCat/slide-to-unlock), built on Reanimated and Gesture Handler.
- **Exit offers**: a second paywall RevenueCat shows when a user leaves the first one without buying.
- **Targeting by Checkpoint**: the dashboard decides which Flow, if any, a reader sees when they open an article or tap a bookmark.
- Checking user **entitlements** with a live `CustomerInfo` listener and gating features accordingly.
- RevenueCat's **Customer Center** for subscription management.
- A modular layout of `core` and `feature` folders that mirrors the sibling samples' modules.

## 📷 Previews

<p align="center">
<img src="arts/0.png" alt="Home" width="265px"/>
<img src="arts/1.png" alt="Article" width="265px"/>
<img src="arts/2.png" alt="Promo sheet" width="265px"/>
</p>

<p align="center">
<img src="arts/3.png" alt="Paywall" width="265px"/>
<img src="arts/4.png" alt="Exit offer" width="265px"/>
<img src="arts/5.png" alt="Subscriptions" width="265px"/>
</p>

<a href="https://www.revenuecat.com/docs/getting-started/quickstart?utm_medium=organic&utm_source=github&utm_campaign=advocate">
<img src="https://github.com/user-attachments/assets/28d587ad-787a-4f67-9e33-2768a631c6e5" align="right" width="12%"/>
</a>

## 🐈 RevenueCat In-App Purchase SDK

Cat Paywall React Native is built using the [RevenueCat SDK for React Native](https://www.revenuecat.com/docs/getting-started/installation/reactnative?utm_medium=organic&utm_source=github&utm_campaign=advocate) to implement in-app subscriptions and a paywall system on top of StoreKit and Google Play Billing. [RevenueCat](https://www.revenuecat.com?utm_medium=organic&utm_source=github&utm_campaign=advocate) handles first-party purchases, manages customer data, supports A/B testing, and provides source-of-truth analytics across platforms.

## 💻 Codelab

This sample pairs with RevenueCat's codelabs. Follow them to set up the stores and the dashboard, and to learn the SDK end to end:

1. [React Native In-App Purchases & Paywalls](https://revenuecat.github.io/codelabs/react-native.html): integrate the React Native SDK, implement in-app purchases, distinguish paying vs. non-paying users, and build a server-driven paywall screen.
2. [RevenueCat App Store Integration](https://revenuecat.github.io/codelabs/app-store/index.html) and [RevenueCat Google Play Integration](https://revenuecat.github.io/codelabs/google-play.html#0): configure products in each store, connect them to the RevenueCat dashboard, and understand **Product / Offering / Package / Entitlement**.

## 🛠 Tech Stack & Open Source Libraries

- [Expo SDK 58](https://docs.expo.dev) with React Native 0.88 and React 19, 100% TypeScript.
- [RevenueCat `react-native-purchases` and `react-native-purchases-ui`](https://github.com/RevenueCat/react-native-purchases) (`11.1.1`): in-app subscriptions, server-driven paywalls, exit offers, checkpoints and the Customer Center.
- [React Navigation](https://reactnavigation.org) native stack, with typed routes that mirror the sibling samples.
- [Reanimated](https://docs.swmansion.com/react-native-reanimated/) and [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) for the slide-to-subscribe control, whose drag and animations run on the UI thread.
- [expo-image](https://docs.expo.dev/versions/latest/sdk/image/) for cached article covers, [expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) for the fading article preview.
- [AsyncStorage](https://github.com/react-native-async-storage/async-storage) for the reading quota and bookmarks, under the same keys as the sibling samples.
- [Jest](https://jestjs.io) with `jest-expo` and [React Native Testing Library](https://callstack.github.io/react-native-testing-library/), ESLint (`eslint-config-expo`) and Prettier.

## 🔨 How to Build This Project

You need Node.js 22.13+ or 24.3+, Xcode 26.4+ with CocoaPods for iOS, and Android Studio with JDK 17+ for Android.

1. Configure your RevenueCat dashboard and store products by following the codelabs above. Then create an [Offering](https://www.revenuecat.com/docs/offerings/overview?utm_medium=organic&utm_source=github&utm_campaign=advocate) with a [Paywall](https://www.revenuecat.com/docs/tools/paywalls?utm_medium=organic&utm_source=github&utm_campaign=advocate), and attach your products to an entitlement named `premium`.

2. Install the dependencies:

   ```bash
   npm install
   ```

3. In the **API Keys** tab of your RevenueCat dashboard, copy the public SDK keys and put them in a `.env.local` file (gitignored):

   ```bash
   cp .env.example .env.local
   ```

   ```bash
   EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=appl_...
   EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=goog_...
   ```

   A [Test Store](https://www.revenuecat.com/docs/test-and-launch/sandbox/test-store?utm_medium=organic&utm_source=github&utm_campaign=advocate) key (`test_...`) works on both platforms while you develop, without any store setup. Test Store keys only run in debug builds.

4. Change `ios.bundleIdentifier` and `android.package` in [`app.json`](app.json) to match the apps you configured in your RevenueCat dashboard.

5. Build and run a [development build](https://docs.expo.dev/develop/development-builds/introduction/) on a simulator, emulator or device:

   ```bash
   npx expo run:ios
   npx expo run:android
   ```

   The `ios` and `android` folders are generated by `npx expo prebuild` and are not committed. Configure native settings through [`app.json`](app.json) and [config plugins](plugins) instead.

> The article feed loads from a public gist, so it shows without an API key. A red banner names the missing environment variable, and the RevenueCat screens explain what to set, until a key is configured. Article taps on Home and bookmark taps go through checkpoints, which need a configured SDK and one successful configuration fetch: without a key they show a **Checkpoint unavailable** alert, and on a first launch offline the SDK shows its configuration error. After you change `.env.local`, restart Metro with `npx expo start --clear`.

## 💎 Premium-only Articles

Some articles are reserved for subscribers. The flag comes from the article feed itself: the pinned gist revision marks three articles with `"premium": true`, and every other article omits the key, which decodes as `false` (see [`article.ts`](src/core/model/article.ts)).

One pure function, [`resolveHomeArticleRoute`](src/core/model/articleAccess.ts), decides what tapping an article on the home grid does:

1. The article is premium and the `premium` entitlement is not active: show the premium paywall. The daily quota of 3 free articles never gates premium articles.
2. Otherwise: run the `article_opened` checkpoint, which opens the article once it passes (see [Targeting by Checkpoint](#-targeting-by-checkpoint)).

Bookmarks apply the same premium check and open everything else directly, so a lapsed subscriber tapping a bookmarked premium article gets the premium paywall. Premium articles show a **Premium** pill, with a lock while the user is not subscribed. Bookmarking itself is a premium feature.

The premium paywall lives in [`usePremiumArticlePaywall`](src/feature/paywalls/usePremiumArticlePaywall.ts), shared by Home and Bookmarks. It presents the current offering with `RevenueCatUI.presentPaywall()`. When a purchase or restore activates `premium`, the tapped article opens once the paywall is gone; closing it without buying keeps the user where they were.

## 🚪 Exit Offers

An exit offer is a second paywall that RevenueCat shows when a user closes your paywall without purchasing, for example with a discount. The premium paywall uses `RevenueCatUI.presentPaywall()`, the presentation API that supports exit offers on both iOS and Android. The SDK shows the exit offer by itself, so the app needs no extra code, and the promise resolves with the exit offer's result: a purchase made from the exit offer unlocks the article just like one made from the main paywall.

The paywall screen behind the **Join Cat Articles** buttons embeds `<RevenueCatUI.Paywall>` under the slide-to-subscribe control, and embedded paywalls do not show exit offers. Neither do Flows served at a checkpoint, which is why premium-only articles stay on `presentPaywall()`.

To set one up in the RevenueCat dashboard:

1. Create a second Offering for the exit offer and [give it its own paywall](https://www.revenuecat.com/docs/tools/paywalls/creating-paywalls?utm_medium=organic&utm_source=github&utm_campaign=advocate).
2. Open the main paywall (the one attached to your current Offering), go to its **Paywall settings**, and choose the new Offering as the **Exit offer**.

## 🎯 Targeting by Checkpoint

A checkpoint is a named moment in the app. The app calls `RevenueCatUI.checkpoint()` there, Targeting rules in the dashboard decide which Flow to show first, and the app continues once the checkpoint passes. The wiring lives in [`useCheckpoints`](src/feature/paywalls/useCheckpoints.ts), and the names in [`checkpoints.ts`](src/core/model/checkpoints.ts).

| Checkpoint        | When                                                                              | Then                                               |
| ----------------- | --------------------------------------------------------------------------------- | -------------------------------------------------- |
| `article_opened`  | A reader taps an article on Home, except a premium-only article without `premium` | Opens the article, if Home is still focused        |
| `bookmark_tapped` | A reader taps a bookmark, on Home or in an article                                | Sets the tapped state, only if `premium` is active |

`article_opened` sends the boolean custom variable `daily_limit_reached`, true once today's free reads reach 3. Rules compare number variables only for equality, so the app keeps the threshold and the dashboard decides what to show at the limit. `bookmark_tapped` re-checks `premium` itself, so bookmarks stay a premium feature whatever the dashboard serves.

Premium-only articles do not use a checkpoint: Flows served at a checkpoint never show exit offers, so they keep `presentPaywall()` and its exit offer.

With no rules, every checkpoint passes right away. Free articles then open past the daily quota, where the article screen's own daily limit block applies, and bookmark taps do nothing for readers without `premium`.

Checkpoints need a [development build](https://docs.expo.dev/develop/development-builds/introduction/); they do not run in Expo Go. To create the variable, the Flow and the two rules, follow the [dashboard setup guide](docs/setup-guide/README.md).

## 📦 Why `react-native-purchases` 11

`react-native-purchases` 12 installs on iOS only through Swift Package Manager. With Expo SDK 58, a prebuild with `experiments.swiftPackageManager` still fails: `react-native-screens` now ships a `Package.swift`, but `expo-dev-client` and some of Expo's own packages cannot be built through Swift Package Manager yet (checked in December 2026). RevenueCat's README recommends version 11 when a native dependency still needs CocoaPods, and version 11 installs through CocoaPods.

The Checkpoints docs list `react-native-purchases-ui` 12.3.0 as the minimum. This sample stays on 11.1.1, which already includes the checkpoint API: its bundled purchases-ios 5.105.0 and purchases-android 11.4.3 enforce hard paywalls at checkpoints (11.1.0's purchases-ios 5.103.2 does not), and the sample's checkpoints were tested on iOS and Android with it. Move to 12.3 or later once Expo's Swift Package Manager support covers these packages.

## 🏛️ Architecture

The `src` folder mirrors the module split of the Compose, SwiftUI and KMP samples, with `App.tsx` and `RootNavigator.tsx` on top:

<p align="center">
<img src="arts/architecture.png" alt="Module dependency graph" />
</p>

Arrows point from a module to its dependencies. Feature modules use **react-native-purchases-ui** for the paywalls, checkpoints and the Customer Center. Home and Bookmarks reach the premium paywall, and Home and Article reach the checkpoints, through `feature/paywalls`. Every call into the core **react-native-purchases** SDK stays in `core/data`, behind the helpers in [`purchases.ts`](src/core/data/purchases.ts).

State flows down through React context providers in `core/data`; events flow up from the screens. [`EntitlementProvider`](src/core/data/EntitlementProvider.tsx) keeps one live `CustomerInfo` (an initial read plus the SDK's update listener), so every screen reacts to purchases, restores, logins and logouts without manual refreshes.

## 🤝 Contribution

Anyone can contribute and improve this project following the [Contributing Guideline](CONTRIBUTING.md).

## 📄 Image Credits

All cat images used in this demo project are copyrighted and belong to [Unsplash](https://unsplash.com/).

## Find this repository useful? 😻

Support it by joining **[stargazers](https://github.com/RevenueCat/cat-paywalls-react-native/stargazers)** for this repository. :star: <br>
Also, **[follow the main contributor](https://github.com/skydoves)** on GitHub for the next creations! 🤩

# License

```xml
Copyright (c) 2026 RevenueCat, Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

   http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
