"use client";

import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import {
  formatRp,
} from "@/lib/utils/pricing";
import {
  buildProductMap,
  sumQtyByProduct,
  getMOQViolations,
  calculateSubtotal,
  sumItemCount,
} from "@/lib/utils/cart";

export default function B2BCheckoutPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);

  const products = useMockDataStore((s) => s.products);
  const branches = useMockDataStore((s) => s.branches);

  // Extract raw object first and memoize array conversion.
  const linesObj = useCartStore((s) => s.lines);
  const cartLines = React.useMemo(() => Object.values(linesObj), [linesObj]);
  const clear = useCartStore((s) => s.clear);

  const productById = useMemo(() => buildProductMap(products), [products]);

  const totalQtyByProduct = useMemo(() => sumQtyByProduct(cartLines), [cartLines]);

  const moqViolations = useMemo(() => {
    return getMOQViolations(productById, totalQtyByProduct, true);
  }, [productById, totalQtyByProduct]);

  const subtotal = useMemo(
    () =>
      calculateSubtotal(cartLines, productById, totalQtyByProduct, "B2B_MASTER"),
    [cartLines, productById, totalQtyByProduct]
  );

  const itemCount = useMemo(() => sumItemCount(cartLines), [cartLines]);

  const distanceKm = 15; // prototype hardcode
  const instantFee = 15000 + 2500 * distanceKm; // from spec

  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "instant">(
    "pickup"
  );
  const [pickupBranchId, setPickupBranchId] = useState<string>(
    branches[0]?.id ?? "gudang_pusat"
  );

  const [paymentMethod, setPaymentMethod] = useState<
    "va" | "ewallet" | "manual_transfer" | "tempo"
  >("tempo");
  const [tempoDays, setTempoDays] = useState<14 | 30>(14);

  const deliveryFee = useMemo(() => {
    if (cartLines.length === 0) return 0;
    if (deliveryMethod === "pickup") return 0;
    return instantFee;
  }, [cartLines.length, deliveryMethod, instantFee]);

  const grandTotal = subtotal + deliveryFee;
  const disablePlaceOrder = cartLines.length === 0 || moqViolations.length > 0;

  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

  if (role !== "B2B_MASTER") return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">B2B Checkout</h1>
          <div className="mt-1 text-sm text-slate-600">
            Store pickup / instant delivery + tempo/manual transfer (prototype)
          </div>
        </div>
      </div>

      {moqViolations.length > 0 ? (
        <div className="rounded-xl border border-brand-accent/30 bg-red-50/60 p-4 text-sm">
          <div className="font-semibold text-red-700">MOQ validation failed</div>
          <div className="mt-1 text-red-800/90">
            Minimum quantity must be met to place an order.
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card title="Delivery Options">
            <div className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "pickup"}
                  onChange={() => setDeliveryMethod("pickup")}
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">Store Pickup</div>
                  <div className="mt-2">
                    <select
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-accent/40"
                      value={pickupBranchId}
                      onChange={(e) => setPickupBranchId(e.target.value)}
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    Shipping fee becomes Rp 0.
                  </div>
                </div>
              </label>

              {distanceKm < 40 ? (
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === "instant"}
                    onChange={() => setDeliveryMethod("instant")}
                  />
                  <div>
                    <div className="text-sm font-semibold">Instant Delivery</div>
                    <div className="mt-1 text-xs text-slate-600">
                      Simulated distance: {distanceKm} km
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Courier fee: Rp {formatRp(instantFee)}
                    </div>
                  </div>
                </label>
              ) : (
                <div className="text-xs text-slate-500">
                  Instant Delivery not available for the current distance (prototype).
                </div>
              )}
            </div>
          </Card>

          <Card title="Payment Options">
            <div className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "va"}
                  onChange={() => setPaymentMethod("va")}
                />
                <div>
                  <div className="text-sm font-semibold">Virtual Account</div>
                  <div className="text-xs text-slate-600">
                    BCA / Mandiri (dummy)
                  </div>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "ewallet"}
                  onChange={() => setPaymentMethod("ewallet")}
                />
                <div>
                  <div className="text-sm font-semibold">E-Wallet</div>
                  <div className="text-xs text-slate-600">
                    GoPay / OVO / QRIS (dummy)
                  </div>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "manual_transfer"}
                  onChange={() => setPaymentMethod("manual_transfer")}
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">Manual Bank Transfer</div>
                  <div className="mt-2">
                    <input
                      type="file"
                      className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-accent/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-accent hover:file:bg-brand-accent/15"
                      disabled={paymentMethod !== "manual_transfer"}
                    />
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    Upload proof of transfer (prototype UI).
                  </div>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "tempo"}
                  onChange={() => setPaymentMethod("tempo")}
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">Pay Later / Tempo</div>
                  <div className="mt-2 flex items-center gap-2">
                    <select
                      className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-accent/40"
                      value={tempoDays}
                      onChange={(e) =>
                        setTempoDays(
                          Number(e.target.value) === 30 ? 30 : 14
                        )
                      }
                      disabled={paymentMethod !== "tempo"}
                    >
                      <option value={14}>Invoice 14 Days</option>
                      <option value={30}>Invoice 30 Days</option>
                    </select>
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    Order status becomes “Pending Payment - Terms”.
                  </div>
                </div>
              </label>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Order Summary">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Items</span>
                <span className="font-semibold">{itemCount} pcs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold">Rp {formatRp(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Delivery fee</span>
                <span className="font-semibold">Rp {formatRp(deliveryFee)}</span>
              </div>
              <div className="my-3 h-px bg-slate-200" />
              <div className="flex justify-between">
                <span className="text-slate-700 font-semibold">Total</span>
                <span className="text-lg font-bold text-brand-accent">
                  Rp {formatRp(grandTotal)}
                </span>
              </div>

              {paymentMethod === "tempo" ? (
                <div className="rounded-lg border border-brand-accent/20 bg-brand-accent/5 p-3 text-xs text-slate-700">
                  Tempo selected ({tempoDays} days). Prototype status:{" "}
                  <span className="font-semibold">Pending Payment - Terms</span>
                </div>
              ) : null}
            </div>
          </Card>

          {placed ? (
            <Card title="Order Confirmed">
              <div className="text-sm text-slate-600">
                Prototype B2B order placed. Cart cleared.
              </div>
            </Card>
          ) : (
            <Button
              variant="primary"
              className="w-full"
              disabled={disablePlaceOrder}
              onClick={() => {
                if (disablePlaceOrder) return;
                clear();
                setPlaced(true);
              }}
            >
              Place B2B Order (Prototype)
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

