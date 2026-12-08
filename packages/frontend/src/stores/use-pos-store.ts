'use client';

import { create } from 'zustand';

export interface PosCartItem {
  productId: string;
  name: string;
  unitPrice: number;
  taxRate: number;
  quantity: number;
}

interface TenantCartState {
  items: PosCartItem[];
  discountAmount: number;
  tenderNote: string;
}

interface PosStoreState {
  cartsByTenant: Record<string, TenantCartState>;
  addItem: (tenantKey: string, item: Omit<PosCartItem, 'quantity'>) => void;
  updateQuantity: (tenantKey: string, productId: string, quantity: number) => void;
  setDiscount: (tenantKey: string, discountAmount: number) => void;
  setTenderNote: (tenantKey: string, tenderNote: string) => void;
  clearCart: (tenantKey: string) => void;
}

const EMPTY_CART: TenantCartState = {
  items: [],
  discountAmount: 0,
  tenderNote: '',
};

export const usePosStore = create<PosStoreState>((set) => ({
  cartsByTenant: {},

  addItem: (tenantKey, item) =>
    set((state) => {
      const current = state.cartsByTenant[tenantKey] ?? EMPTY_CART;
      const existing = current.items.find((i) => i.productId === item.productId);
      const nextItems = existing
        ? current.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        : [...current.items, { ...item, quantity: 1 }];

      return {
        cartsByTenant: {
          ...state.cartsByTenant,
          [tenantKey]: { ...current, items: nextItems },
        },
      };
    }),

  updateQuantity: (tenantKey, productId, quantity) =>
    set((state) => {
      const current = state.cartsByTenant[tenantKey] ?? EMPTY_CART;
      const nextItems =
        quantity <= 0
          ? current.items.filter((i) => i.productId !== productId)
          : current.items.map((i) =>
              i.productId === productId ? { ...i, quantity } : i
            );

      return {
        cartsByTenant: {
          ...state.cartsByTenant,
          [tenantKey]: { ...current, items: nextItems },
        },
      };
    }),

  setDiscount: (tenantKey, discountAmount) =>
    set((state) => {
      const current = state.cartsByTenant[tenantKey] ?? EMPTY_CART;
      return {
        cartsByTenant: {
          ...state.cartsByTenant,
          [tenantKey]: { ...current, discountAmount: Math.max(0, discountAmount) },
        },
      };
    }),

  setTenderNote: (tenantKey, tenderNote) =>
    set((state) => {
      const current = state.cartsByTenant[tenantKey] ?? EMPTY_CART;
      return {
        cartsByTenant: {
          ...state.cartsByTenant,
          [tenantKey]: { ...current, tenderNote },
        },
      };
    }),

  clearCart: (tenantKey) =>
    set((state) => ({
      cartsByTenant: {
        ...state.cartsByTenant,
        [tenantKey]: EMPTY_CART,
      },
    })),
}));
