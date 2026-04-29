"use client";

import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import {
  formatRp,
  getApplicableTier,
} from "@/lib/utils/pricing";
import {
  buildProductMap,
  sumQtyByProduct,
  getMOQViolations,
  calculateSubtotal,
  sumItemCount,
} from "@/lib/utils/cart";
import { useTransientNotice } from "@/lib/hooks/useTransientNotice";
import { InlineToast } from "@/components/ui/inline-toast";

export default function B2BCartPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);

  const products = useMockDataStore((s) => s.products);
  const productById = useMemo(() => buildProductMap(products), [products]);

  // Extract raw object first and memoize array conversion.
  const linesObj = useCartStore((s) => s.lines);
  const cartLines = React.useMemo(() => Object.values(linesObj), [linesObj]);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const clear = useCartStore((s) => s.clear);

  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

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

  const [inlineQtyDraft, setInlineQtyDraft] = useState<Record<string, number>>(
    {}
  );
  const { notice, showNotice } = useTransientNotice(1500);

  const moqByProductId = useMemo(() => {
    const map = new Map<string, { moq: number; have: number }>();
    for (const v of moqViolations) {
      map.set(v.productId, { moq: v.moq, have: v.have });
    }
    return map;
  }, [moqViolations]);

  const proceedDisabled = cartLines.length === 0 || moqViolations.length > 0;

  if (role !== "B2B_MASTER") return null;

  return (
    <section className="max-w-7xl mx-auto p-4 md:p-8">
      {notice ? (
        <div className="mb-4">
          <InlineToast message={notice} />
        </div>
      ) : null}
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">B2B Cart</h1>
          <p className="text-sm text-slate-600">
            Tiered wholesale pricing with MOQ checks
          </p>
        </div>
        <button
          type="button"
          onClick={() => clear()}
          disabled={cartLines.length === 0}
          className="self-start rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Clear Cart
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="lg:w-2/3">
          {cartLines.length === 0 ? (
            <div className="bg-white border rounded-lg p-8 shadow-sm text-center text-slate-500">
              Cart is empty. Add products from dashboard or product detail.
            </div>
          ) : (
            cartLines.map((line) => {
              const product = productById.get(line.productId);
              if (!product) return null;

              const variant = line.variantId
                ? product.variants.find((v) => v.id === line.variantId)
                : undefined;

              const qtyDraftKey = `${line.productId}::${line.variantId ?? "all"}`;
              const draftQty = inlineQtyDraft[qtyDraftKey] ?? line.quantity;

              const totalQty = totalQtyByProduct[line.productId] ?? 0;
              const tier = getApplicableTier(product.price_tiers, totalQty);
              const lineSubtotal = draftQty * tier.price;
              const lineMoqIssue = moqByProductId.get(line.productId);

              return (
                <article
                  key={qtyDraftKey}
                  className="bg-white border rounded-lg p-4 mb-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="h-16 w-16 shrink-0 rounded-md border border-slate-200 bg-slate-100" />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm md:text-base font-semibold text-slate-900">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          {variant ? `Variant: ${variant.name}` : "All variants"} • SKU:{" "}
                          {product.sku}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          Unit (tiered): Rp {formatRp(tier.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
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
                            setQuantity(line.productId, draftQty, line.variantId);
                            showNotice("Cart quantity updated.");
                          }}
                          className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1 text-right text-sm outline-none focus:ring-2 focus:ring-brand-accent/40"
                        />
                        <span className="text-xs text-slate-500">pcs</span>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-500">Line total</div>
                        <div className="text-sm md:text-base font-semibold text-slate-900">
                          Rp {formatRp(lineSubtotal)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {lineMoqIssue ? (
                    <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                      Minimum {lineMoqIssue.moq} pcs required for wholesale pricing. Current quantity: {lineMoqIssue.have} pcs.
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>
        <aside className="lg:w-1/3">
          <div className="sticky top-24 bg-gray-50 border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Items</span>
                <span className="font-semibold text-slate-900">{itemCount} pcs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold text-slate-900">Rp {formatRp(subtotal)}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Total</span>
                <span className="text-lg font-bold text-slate-900">Rp {formatRp(subtotal)}</span>
              </div>

              {moqViolations.length > 0 ? (
                <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  MOQ is not met for one or more products. Please adjust quantities before checkout.
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => router.push("/b2b/checkout")}
              disabled={proceedDisabled}
              className="mt-6 w-full rounded-lg px-4 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: "rgb(var(--color-brand-primary) / 1)" }}
            >
              Proceed to Checkout
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

