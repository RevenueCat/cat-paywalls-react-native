import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { errorMessage, hasPremium, isPurchasesConfigured } from './purchases';

type EntitlementState = {
  customerInfo: CustomerInfo | null;
  isPremium: boolean;
  /** False until the first CustomerInfo arrives (or fails), so callers can avoid acting on a guess. */
  isReady: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const EntitlementContext = createContext<EntitlementState | null>(null);

/**
 * One live source of truth for the `premium` entitlement: an initial read plus the SDK's
 * CustomerInfo listener, so every screen updates after a purchase, restore, login or logout.
 */
export function EntitlementProvider({ children }: { children: ReactNode }) {
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isReady, setIsReady] = useState(!isPurchasesConfigured());
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isPurchasesConfigured()) return;
    try {
      setCustomerInfo(await Purchases.getCustomerInfo());
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isPurchasesConfigured()) return;
    // A listener update is always at least as new as the initial read, so the read must not
    // overwrite one that already arrived.
    let updated = false;
    const listener = (info: CustomerInfo) => {
      updated = true;
      setCustomerInfo(info);
      setError(null);
      setIsReady(true);
    };
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(
      (info) => {
        if (!updated) listener(info);
      },
      (e) => {
        if (updated) return;
        setError(errorMessage(e));
        setIsReady(true);
      },
    );
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, []);

  const value = useMemo(
    () => ({ customerInfo, isPremium: hasPremium(customerInfo), isReady, error, refresh }),
    [customerInfo, isReady, error, refresh],
  );
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export function useEntitlement(): EntitlementState {
  const state = useContext(EntitlementContext);
  if (!state) throw new Error('useEntitlement must be used inside <EntitlementProvider>');
  return state;
}
