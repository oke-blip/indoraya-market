"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp, getApplicableTier } from "@/lib/utils/pricing";
import {
  buildProductMap,
  sumQtyByProduct,
  getMOQViolations,
  calculateSubtotal,
  sumItemCount,
} from "@/lib/utils/cart";
import { useTransientNotice } from "@/lib/hooks/useTransientNotice";
import { InlineToast } from "@/components/ui/inline-toast";

export default function CartPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);

  const products = useMockDataStore((s) => s.products);
  // Extract the raw object first.
  const lines = useCartStore((s) => s.lines);
  // Convert to array outside the selector to avoid unstable snapshots.
  const cartLines = React.useMemo(() => Object.values(lines), [lines]);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const clear = useCartStore((s) => s.clear);

  const productById = useMemo(() => buildProductMap(products), [products]);

  const totalQtyByProduct = useMemo(() => sumQtyByProduct(cartLines), [cartLines]);

  const moqViolations = useMemo(() => {
    if (role !== "B2B_MASTER") return [];
    return getMOQViolations(productById, totalQtyByProduct, false);
  }, [role, productById, totalQtyByProduct]);

  const subtotal = useMemo(
    () =>
      calculateSubtotal(
        cartLines,
        productById,
        totalQtyByProduct,
        role === "B2B_MASTER" ? "B2B_MASTER" : "B2C"
      ),
    [cartLines, productById, role, totalQtyByProduct]
  );

  const itemCount = useMemo(() => sumItemCount(cartLines), [cartLines]);

  const [inlineQtyDraft, setInlineQtyDraft] = useState<Record<string, number>>(
    {}
  );
  const [zipCode, setZipCode] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const { notice, showNotice } = useTransientNotice(1500);

  const proceedDisabled = cartLines.length === 0 || moqViolations.length > 0;
  const estimatedTax = Math.round(subtotal * 0.11);
  const shippingEstimator = cartLines.length > 0 ? 15000 : 0;
  const total = subtotal + estimatedTax + shippingEstimator;

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
      {notice ? (
        <div className="mb-4">
          <InlineToast message={notice} />
        </div>
      ) : null}
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Your Cart</h1>
          <div className="mt-1 text-sm text-slate-600">
            {role === "B2B_MASTER"
              ? "Wholesale cart with MOQ & tiered pricing"
              : "Retail cart with standard pricing"}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => clear()}
            disabled={cartLines.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      {role === "B2B_MASTER" && moqViolations.length > 0 ? (
        <div className="rounded-xl border border-brand-accent/30 bg-red-50/60 p-4 text-sm">
          <div className="font-semibold text-red-700">
            MOQ validation failed
          </div>
          <div className="mt-1 text-red-800/90">
            Minimum quantity must be met to use wholesale price.
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {moqViolations.map((v) => {
              const p = productById.get(v.productId);
              return (
                <div key={v.productId} className="rounded-lg bg-white p-3">
                  <div className="font-semibold">{p?.name ?? v.productId}</div>
                  <div className="mt-1 text-xs text-slate-600">
                    Minimum {v.moq} pcs required for wholesale price on this
                    item. You have {v.have} pcs.
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="lg:w-2/3">
          <div className="bg-white shadow-sm border rounded-xl p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Cart Items</h2>
            <div className="space-y-4">
            {cartLines.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00FF00]/10">
                  <ShoppingBag className="h-8 w-8 text-[#00FF00]" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900">Your cart is empty</h3>
                <p className="mt-2 max-w-md text-sm text-slate-500">
                  Looks like you have not added anything yet. Explore products and come back when you are ready.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="mt-6 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cartLines.map((line) => {
                const product = productById.get(line.productId);
                if (!product) return null;

                const variant =
                  line.variantId
                    ? product.variants.find((v) => v.id === line.variantId)
                    : undefined;

                const qtyDraftKey = `${line.productId}::${line.variantId ?? "all"}`;
                const draftQty = inlineQtyDraft[qtyDraftKey] ?? line.quantity;

                const unitPrice =
                  role === "B2B_MASTER"
                    ? getApplicableTier(
                        product.price_tiers,
                        totalQtyByProduct[line.productId] ?? 0
                      ).price
                    : product.price_b2c;

                return (
                  <div
                    key={qtyDraftKey}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0 flex flex-1 items-center gap-4">
                        <div className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-100" />
                        <div className="min-w-0">
                        <div className="truncate text-base font-semibold text-slate-900">
                          {product.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {variant ? `Variant: ${variant.name}` : "All variants"} •{" "}
                          SKU: {product.sku}
                        </div>
                        <div className="mt-2 text-xs font-semibold text-slate-700">
                          Unit: Rp {formatRp(unitPrice)}
                        </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 md:w-[280px]">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-right text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/40"
                            value={draftQty}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              const safe = Number.isFinite(next)
                                ? Math.max(0, Math.floor(next))
                                : 0;
                              setInlineQtyDraft((prev) => ({
                                ...prev,
                                [qtyDraftKey]: safe,
                              }));
                            }}
                            onBlur={() => {
                              setQuantity(
                                line.productId,
                                draftQty,
                                line.variantId
                              );
                              showNotice("Cart quantity updated.");
                            }}
                          />
                          <div className="text-xs text-slate-500">pcs</div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-slate-500">Subtotal</div>
                          <div className="text-base font-semibold text-slate-900">
                            Rp {formatRp(draftQty * unitPrice)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {role === "B2B_MASTER" && moqViolations.some((v) => v.productId === line.productId) ? (
                      <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                        MOQ warning: minimum quantity for wholesale pricing has not been reached for this product.
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
            </div>
          </div>
        </div>

        <aside className="lg:w-1/3">
          <div className="sticky top-24 bg-white shadow-md border border-gray-100 rounded-xl p-6">
            <h2 className="text-xl font-bold text-slate-900">Order Summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Items</span>
                <span className="font-semibold text-slate-900">{itemCount} pcs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-semibold text-slate-900">Rp {formatRp(subtotal)}</span>
              </div>

              <div className="pt-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Shipping Estimator
                </label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="ZIP code"
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Estimated Tax</span>
                <span className="font-semibold text-slate-900">Rp {formatRp(estimatedTax)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Shipping</span>
                <span className="font-semibold text-slate-900">Rp {formatRp(shippingEstimator)}</span>
              </div>

              <div className="my-3 h-px bg-slate-200" />
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-slate-900">Total</span>
                <span className="text-lg font-bold text-slate-900">Rp {formatRp(total)}</span>
              </div>

              <div className="pt-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Promo Code
                </label>
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter promo code"
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/checkout")}
              disabled={proceedDisabled}
              className="mt-6 w-full rounded-lg bg-[#00FF00] px-4 py-3 text-base font-bold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Proceed to Checkout
            </button>

            {role === "B2B_MASTER" && moqViolations.length > 0 ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                MOQ not met for some items.
              </div>
            ) : null}
          </div>
        </aside>
      </div>
      </div>
    </section>
  );
}

