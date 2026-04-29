"use client";

import { create } from "zustand";

export type CartLine = {
  productId: string;
  variantId?: string;
  quantity: number;
};

export type UserAddress = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  fullAddress: string;
};

export type PlaceOrderDetails = {
  addressId: string;
  deliveryMethod: "standard_courier" | "instant_delivery" | "pickup_branch";
  pickupBranchId?: string;
  paymentMethod: "bca_va" | "gopay_qris" | "tempo_14";
  shippingFee: number;
  subtotal: number;
  grandTotal: number;
};

export type OrderHistoryItem = {
  id: string;
  createdAt: string;
  status: "ONGOING" | "DONE" | "CANCELLED";
  lines: CartLine[];
  details: PlaceOrderDetails;
};

type CartState = {
  lines: Record<string, CartLine>;
  isToastOpen: boolean;
  userAddresses: UserAddress[];
  orderHistory: OrderHistoryItem[];
  addBulk: (productId: string, quantity: number, variantId?: string) => void;
  setQuantity: (
    productId: string,
    quantity: number,
    variantId?: string
  ) => void;
  clear: () => void;
  closeToast: () => void;
  placeOrder: (orderDetails: PlaceOrderDetails) => string;
};

function lineKey(productId: string, variantId?: string) {
  return `${productId}::${variantId ?? "all"}`;
}

export const useCartStore = create<CartState>((set) => ({
  lines: {},
  isToastOpen: false,
  userAddresses: [
    {
      id: "addr_rumah",
      label: "Alamat Rumah",
      recipient: "Alex",
      phone: "0812-0000-1111",
      fullAddress: "Jl. Melati No. 12, Jakarta Barat",
    },
    {
      id: "addr_toko",
      label: "Alamat Toko",
      recipient: "Toko Maju Jaya",
      phone: "0813-2222-3333",
      fullAddress: "Ruko ITC Roxy Mas Blok C1, Jakarta Pusat",
    },
  ],
  orderHistory: [],

  addBulk: (productId, quantity, variantId) =>
    set((state) => {
      const safeQty = Math.max(0, Math.floor(quantity));
      if (!safeQty) return state;

      const key = lineKey(productId, variantId);
      const prev = state.lines[key]?.quantity ?? 0;
      return {
        isToastOpen: true,
        lines: {
          ...state.lines,
          [key]: { productId, variantId, quantity: prev + safeQty },
        },
      };
    }),

  setQuantity: (productId, quantity, variantId) =>
    set((state) => {
      const safeQty = Math.max(0, Math.floor(quantity));
      const key = lineKey(productId, variantId);
      if (!safeQty) {
        const { [key]: _removed, ...rest } = state.lines;
        return { lines: rest };
      }
      return {
        lines: {
          ...state.lines,
          [key]: { productId, variantId, quantity: safeQty },
        },
      };
    }),

  clear: () => set({ lines: {} }),
  closeToast: () => set({ isToastOpen: false }),

  placeOrder: (orderDetails) => {
    const orderId = `ORD-2026-${Date.now().toString().slice(-8)}`;

    set((state) => {
      const lines = Object.values(state.lines);
      if (lines.length === 0) return state;
      const statusCycle: Array<"ONGOING" | "DONE" | "CANCELLED"> = [
        "ONGOING",
        "DONE",
        "CANCELLED",
      ];
      const status = statusCycle[state.orderHistory.length % statusCycle.length];

      return {
        lines: {},
        orderHistory: [
          {
            id: orderId,
            createdAt: new Date().toISOString(),
            status,
            lines,
            details: orderDetails,
          },
          ...state.orderHistory,
        ],
      };
    });

    return orderId;
  },
}));

