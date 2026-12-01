import RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';

import { fetchCustomerInfo } from '../../../core/data/purchases';
import { presentPremiumPaywall } from '../usePremiumArticlePaywall';

jest.mock('react-native-purchases-ui', () => ({
  __esModule: true,
  default: { presentPaywall: jest.fn() },
  PAYWALL_RESULT: {
    NOT_PRESENTED: 'NOT_PRESENTED',
    ERROR: 'ERROR',
    CANCELLED: 'CANCELLED',
    PURCHASED: 'PURCHASED',
    RESTORED: 'RESTORED',
  },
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
  fetchCustomerInfo: jest.fn(),
}));

function customerInfo(premiumActive: boolean) {
  const active = premiumActive ? { premium: { isActive: true } } : {};
  return { entitlements: { active, all: active } };
}

function givenPaywall(result: PAYWALL_RESULT, premiumActive: boolean) {
  jest.mocked(RevenueCatUI.presentPaywall).mockResolvedValue(result);
  jest.mocked(fetchCustomerInfo).mockResolvedValue(customerInfo(premiumActive) as never);
}

it('unlocks after a purchase', async () => {
  givenPaywall(PAYWALL_RESULT.PURCHASED, true);
  await expect(presentPremiumPaywall()).resolves.toBe(true);
});

// Android keeps the paywall open after a restore; closing the exit offer then reports CANCELLED.
it('unlocks when premium is active even though the paywall reports CANCELLED', async () => {
  givenPaywall(PAYWALL_RESULT.CANCELLED, true);
  await expect(presentPremiumPaywall()).resolves.toBe(true);
});

it('stays locked when the user leaves without buying', async () => {
  givenPaywall(PAYWALL_RESULT.CANCELLED, false);
  await expect(presentPremiumPaywall()).resolves.toBe(false);
});

it('stays locked when a restore finds no premium purchase', async () => {
  givenPaywall(PAYWALL_RESULT.RESTORED, false);
  await expect(presentPremiumPaywall()).resolves.toBe(false);
});

it('does not report a failed purchase inside the paywall as a presentation error', async () => {
  givenPaywall(PAYWALL_RESULT.ERROR, false);
  await expect(presentPremiumPaywall()).resolves.toBe(false);
});
