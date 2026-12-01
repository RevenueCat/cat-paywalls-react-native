import { Platform } from 'react-native';
import Purchases, {
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
  type CustomerInfo,
  type PurchasesOffering,
  type PurchasesPackage,
} from 'react-native-purchases';

import { ENTITLEMENT_PREMIUM } from '../model/articleAccess';

// babel-preset-expo inlines only literal `process.env.EXPO_PUBLIC_*` reads, so keep them literal.
const IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
const ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

export const API_KEY_ENV_NAME =
  Platform.OS === 'ios'
    ? 'EXPO_PUBLIC_REVENUECAT_IOS_API_KEY'
    : 'EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY';

export const MISSING_API_KEY_MESSAGE = `RevenueCat is not configured. Set ${API_KEY_ENV_NAME} in .env.local, then restart Metro with \`npx expo start --clear\`.`;

let configured = false;

/**
 * Configures the SDK once at launch. Without an API key the articles still load, but every
 * RevenueCat feature reports MISSING_API_KEY_MESSAGE instead of failing silently.
 */
export function configurePurchases(): boolean {
  if (configured) return true;
  const apiKey = (Platform.OS === 'ios' ? IOS_API_KEY : ANDROID_API_KEY)?.trim();
  if (!apiKey) {
    console.error(MISSING_API_KEY_MESSAGE);
    return false;
  }
  void Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey, appUserID: null, diagnosticsEnabled: true });
  configured = true;
  return true;
}

export function isPurchasesConfigured(): boolean {
  return configured;
}

export function assertPurchasesConfigured(): void {
  if (!configured) throw new Error(MISSING_API_KEY_MESSAGE);
}

export function hasPremium(customerInfo: CustomerInfo | null | undefined): boolean {
  return customerInfo?.entitlements.active[ENTITLEMENT_PREMIUM]?.isActive === true;
}

export function isPurchaseCancelled(error: unknown): boolean {
  const purchasesError = error as { code?: string; userCancelled?: boolean | null } | null;
  return (
    purchasesError?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR ||
    purchasesError?.userCancelled === true
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

export async function fetchCurrentOffering(): Promise<PurchasesOffering> {
  assertPurchasesConfigured();
  const offerings = await Purchases.getOfferings();
  if (!offerings.current) {
    throw new Error('No current offering available');
  }
  return offerings.current;
}

export async function fetchCustomerInfo(): Promise<CustomerInfo> {
  assertPurchasesConfigured();
  return Purchases.getCustomerInfo();
}

export async function fetchIsAnonymous(): Promise<boolean> {
  assertPurchasesConfigured();
  return Purchases.isAnonymous();
}

export async function logInUser(appUserID: string): Promise<CustomerInfo> {
  assertPurchasesConfigured();
  const { customerInfo } = await Purchases.logIn(appUserID);
  return customerInfo;
}

export async function logOutUser(): Promise<CustomerInfo> {
  assertPurchasesConfigured();
  return Purchases.logOut();
}

export async function purchase(aPackage: PurchasesPackage): Promise<CustomerInfo> {
  assertPurchasesConfigured();
  const { customerInfo } = await Purchases.purchasePackage(aPackage);
  return customerInfo;
}
