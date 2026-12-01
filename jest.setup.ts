import 'react-native-gesture-handler/jestSetup';
import { setUpTests } from 'react-native-reanimated';

// Reanimated's Jest resolver loads the JS build of react-native-worklets, but Gesture Handler's
// native wrapper still hands that build's getUIRuntimeHolder (which throws outside a native
// runtime) to its UI-runtime installer. Use the installer Gesture Handler ships for JS runtimes.
// Both paths, like Gesture Handler's own jestSetup: `jest-utils` loads the compiled lib/module copy.
jest.mock('react-native-gesture-handler/src/handlers/gestures/installUIRuntimeBindings', () =>
  jest.requireActual(
    'react-native-gesture-handler/src/handlers/gestures/installUIRuntimeBindings.web',
  ),
);
jest.mock(
  'react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings',
  () =>
    jest.requireActual(
      'react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings.web',
    ),
);

setUpTests();
