"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp, sumStock, getApplicableTier } from "@/lib/utils/pricing";
import { useTransientNotice } from "@/lib/hooks/useTransientNotice";
import { InlineToast } from "@/components/ui/inline-toast";

export default function B2BCatalogPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const products = useMockDataStore((s) => s.products);
  const addBulk = useCartStore((s) => s.addBulk);

  // Quantity draft by product id.
  const [qtyByProductId, setQtyByProductId] = useState<Record<string, number>>(
    {}
  );
  const { notice: submitNotice, showNotice: showSubmitNotice } =
    useTransientNotice(1800);

  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

  const stockByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.id, sumStock(p.stock));
    }
    return map;
  }, [products]);

  const proposedLines = useMemo(() => {
    return products
      .map((p) => {
        const qty = qtyByProductId[p.id] ?? 0;
        const stock = stockByProductId.get(p.id) ?? 0;
        if (!qty) return null;
        return { product: p, qty, stock };
      })
      .filter(Boolean) as Array<{ product: (typeof products)[number]; qty: number; stock: number }>;
  }, [products, qtyByProductId, stockByProductId]);

  const allValid = useMemo(() => {
    if (proposedLines.length === 0) return false;
    for (const line of proposedLines) {
      if (line.qty > line.stock) return false;
      if (line.qty <= 0) return false;
    }
    return true;
  }, [proposedLines]);

  if (role !== "B2B_MASTER") return null;

  return (
    <section className="max-w-7xl mx-auto p-4 md:p-8 space-y-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
            B2B Bulk Ordering
          </h1>
          <p className="text-sm text-slate-600">
            Enter quantities for multiple products, then add all to cart at
            tiered wholesale prices (prototype).
          </p>
        </div>

        <div className="text-sm text-slate-600">
          Tier prices update based on entered quantity.
        </div>
      </div>

      {submitNotice ? (
        <InlineToast message={submitNotice} />
      ) : null}

      <Card title="Bulk Add-to-Cart Matrix">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="bg-white px-3 py-3 text-left text-xs font-semibold text-slate-600 border-b border-slate-200">
                  Product
                </th>
                <th className="bg-white px-3 py-3 text-left text-xs font-semibold text-slate-600 border-b border-slate-200">
                  Available (All Branches)
                </th>
                <th className="bg-white px-3 py-3 text-right text-xs font-semibold text-slate-600 border-b border-slate-200">
                  Qty
                </th>
                <th className="bg-white px-3 py-3 text-right text-xs font-semibold text-slate-600 border-b border-slate-200">
                  Tier Unit Price
                </th>
                <th className="bg-white px-3 py-3 text-right text-xs font-semibold text-slate-600 border-b border-slate-200">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const qty = qtyByProductId[product.id] ?? 0;
                const stock = stockByProductId.get(product.id) ?? 0;
                const tier =
                  qty > 0
                    ? getApplicableTier(product.price_tiers, qty)
                    : product.price_tiers.slice().sort((a, b) => a.min_qty - b.min_qty)[0];

                const exceeds = qty > stock;
                const subtotal = qty > 0 ? qty * tier.price : 0;

                return (
                  <tr key={product.id}>
                    <td className="border-b border-slate-100 px-3 py-3 align-top">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-slate-900">
                          {product.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          SKU: {product.sku}
                        </div>
                        <div className="text-xs text-slate-500">
                          Category: {product.category}
                        </div>
                      </div>
                      {exceeds ? (
                        <div className="mt-2 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700">
                          Qty exceeds available stock.
                        </div>
                      ) : null}
                    </td>
                    <td className="border-b border-slate-100 px-3 py-3 align-top">
                      <div className="text-sm font-semibold text-slate-900">
                        {stock.toLocaleString()} pcs
                      </div>
                    </td>
                    <td className="border-b border-slate-100 px-3 py-3 text-right align-top">
                      <input
                        type="number"
                        min={0}
                        value={qty}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          const safe = Number.isFinite(next) ? Math.max(0, Math.floor(next)) : 0;
                          setQtyByProductId((prev) => ({ ...prev, [product.id]: safe }));
                        }}
                        className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 text-right text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                      />
                    </td>
                    <td className="border-b border-slate-100 px-3 py-3 text-right align-top">
                      <div className="text-sm font-semibold text-slate-900">
                        Rp {formatRp(tier.price)}
                      </div>
                      {qty > 0 ? (
                        <div className="text-xs text-slate-500">
                          Tier: {tier.min_qty}+
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500">Enter qty</div>
                      )}
                    </td>
                    <td className="border-b border-slate-100 px-3 py-3 text-right align-top">
                      <div className="text-sm font-semibold text-slate-900">
                        Rp {formatRp(subtotal)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-600">
            Products selected: <span className="font-semibold text-slate-900">{proposedLines.length}</span>
          </div>
          <button
            type="button"
            disabled={!allValid}
            onClick={() => {
              let totalAdded = 0;
              for (const line of proposedLines) {
                addBulk(line.product.id, line.qty);
                totalAdded += line.qty;
              }
              showSubmitNotice(`${totalAdded} item(s) added to cart.`);
              setQtyByProductId({});
            }}
            className="w-full sm:w-auto rounded-lg bg-[#00FF00] px-6 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Add All to Cart
          </button>
        </div>
      </Card>
    </section>
  );
}
