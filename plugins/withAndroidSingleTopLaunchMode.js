const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

// Expo generates MainActivity with launchMode="singleTask", which can cancel a purchase while the
// user verifies payment in another app (for example a bank app). RevenueCat requires standard or
// singleTop for the Activity that starts purchases.
module.exports = function withAndroidSingleTopLaunchMode(config) {
  return withAndroidManifest(config, (config) => {
    const mainActivity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);
    mainActivity.$['android:launchMode'] = 'singleTop';
    return config;
  });
};
