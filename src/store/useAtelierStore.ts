import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { FulfillmentKey } from "@/data/catalog";
import type { Locale } from "@/i18n/translations";

export type Currency = "NGN" | "USD";

export interface CartItem {
  lineId: string;
  productId: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  image: string;
  fulfillment: FulfillmentKey;
  fabricId: string;
  fabricNameEn: string;
  fabricNameFr: string;
  sizeLabel: string;
  measurements?: Record<string, string>;
  measurementsLater?: boolean;
  unitNgn: number;
  unitUsd: number;
  etaEn: string;
  etaFr: string;
  quantity: number;
}

interface AtelierState {
  locale: Locale;
  currency: Currency;
  cart: CartItem[];
  wishlist: string[];
  savedMeasurements: Record<string, string>;
  splitMixedShipping: boolean;
  isCartOpen: boolean;
  hasHydrated: boolean;
  setHydrated: (v: boolean) => void;
  setLocale: (l: Locale) => void;
  setCurrency: (c: Currency) => void;
  openCart: () => void;
  closeCart: () => void;
  setSplitMixedShipping: (v: boolean) => void;
  addToCart: (item: Omit<CartItem, "lineId">) => void;
  removeFromCart: (lineId: string) => void;
  updateQty: (lineId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  saveMeasurements: (m: Record<string, string>) => void;
}

export const useAtelierStore = create<AtelierState>()(
  persist(
    (set, get) => ({
      locale: "en",
      currency: "NGN",
      cart: [],
      wishlist: [],
      savedMeasurements: {},
      splitMixedShipping: false,
      isCartOpen: false,
      hasHydrated: false,

      setHydrated: (v) => set({ hasHydrated: v }),

      setLocale: (locale) => {
        if (typeof document !== "undefined") {
          document.cookie = `atelier_lang=${locale}; path=/; max-age=31536000`;
          document.documentElement.lang = locale;
        }
        set({ locale });
      },

      setCurrency: (currency) => {
        if (typeof document !== "undefined") {
          document.cookie = `atelier_currency=${currency}; path=/; max-age=31536000`;
        }
        set({ currency });
      },

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      setSplitMixedShipping: (splitMixedShipping) => set({ splitMixedShipping }),

      addToCart: (item) => {
        const measHash = item.measurements
          ? JSON.stringify(item.measurements)
          : item.measurementsLater
          ? "later"
          : "std";
        const lineId = `${item.productId}::${item.fulfillment}::${item.fabricId}::${item.sizeLabel}::${measHash}`;
        const existing = get().cart.find((c) => c.lineId === lineId);

        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.lineId === lineId
                ? { ...c, quantity: c.quantity + item.quantity }
                : c
            ),
            isCartOpen: true,
          });
        } else {
          set({
            cart: [...get().cart, { ...item, lineId }],
            isCartOpen: true,
          });
        }
      },

      removeFromCart: (lineId) =>
        set({ cart: get().cart.filter((c) => c.lineId !== lineId) }),

      updateQty: (lineId, qty) => {
        if (qty <= 0) {
          get().removeFromCart(lineId);
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.lineId === lineId ? { ...c, quantity: qty } : c
          ),
        });
      },

      clearCart: () => set({ cart: [], splitMixedShipping: false }),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set({
          wishlist: exists
            ? get().wishlist.filter((id) => id !== productId)
            : [...get().wishlist, productId],
        });
      },

      saveMeasurements: (savedMeasurements) => set({ savedMeasurements }),
    }),
    {
      name: "atelier_fashion_store_v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export function formatMoney(
  amountNgn: number,
  amountUsd: number,
  currency: Currency
): string {
  if (currency === "NGN") {
    return `₦${amountNgn.toLocaleString("en-NG")}`;
  }
  return `$${amountUsd.toLocaleString("en-US")}`;
}