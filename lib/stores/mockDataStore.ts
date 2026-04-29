"use client";

import { create } from "zustand";
import { branches } from "@/lib/data/branches";
import { tierLevels } from "@/lib/data/tiers";
import { products } from "@/lib/data/products";
import type { Branch, Product, TierLevel } from "@/lib/types/indoraya";

type MockDataState = {
  products: Product[];
  branches: Branch[];
  tierLevels: TierLevel[];
};

export const useMockDataStore = create<MockDataState>(() => ({
  products,
  branches,
  tierLevels,
}));

