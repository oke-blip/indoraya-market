"use client";

import { create } from "zustand";
import type { Role, User } from "@/lib/types/indoraya";

type AuthState = {
  role: Role;
  isAuthenticated: boolean;
  user?: User;
  loginAsB2C: () => void;
  loginAsB2B: () => void;
  logout: () => void;
};

const demoB2CUser: User = {
  id: "u_b2c_001",
  name: "Customer Demo",
  email: "b2c@example.com",
  role: "B2C_REGULAR",
};

const demoB2BUser: User = {
  id: "u_b2b_001",
  name: "Toko Maju Jaya",
  email: "dealer@majujaya.com",
  role: "B2B_MASTER",
  tierLevel: "Gold",
};

export const useAuthStore = create<AuthState>((set) => ({
  role: "GUEST",
  isAuthenticated: false,
  user: undefined,

  loginAsB2C: () =>
    set({
      role: "B2C_REGULAR",
      isAuthenticated: true,
      user: demoB2CUser,
    }),

  loginAsB2B: () =>
    set({
      role: "B2B_MASTER",
      isAuthenticated: true,
      user: demoB2BUser,
    }),

  logout: () =>
    set({
      role: "GUEST",
      isAuthenticated: false,
      user: undefined,
    }),
}));

