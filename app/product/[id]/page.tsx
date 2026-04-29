"use client";

import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, PackageCheck, MapPin } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp, getApplicableTier, sumStock } from "@/lib/utils/pricing";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const role = useAuthStore((s) => s.role);
  const products = useMockDataStore((s) => s.products);
  const addBulk = useCartStore((s) => s.addBulk);

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const [b2cQty, setB2cQty] = useState(1);
  const [variantQtyById, setVariantQtyById] = useState<Record<string, number>>(
    {}
  );

  if (!product) {
    return (
      <section className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Product Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not find product with ID: {id}
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-4 rounded-lg bg-[#00FF00] px-4 py-2 text-sm font-bold text-slate-900"
          >
            Back to Home
          </button>
        </div>
      </section>
    );
  }

  const isB2B = role === "B2B_MASTER";
  const availableTotal = sumStock(product.stock);

  const totalRequested = product.variants.reduce(
    (sum, v) => sum + (variantQtyById[v.id] ?? 0),
    0
  );
  const activeTier = getApplicableTier(product.price_tiers, totalRequested);
  const b2bUnitPrice = activeTier?.price ?? product.price_tiers[0]?.price ?? 0;
  const b2bSubtotal = totalRequested * b2bUnitPrice;

  const exceedsStock = totalRequested > availableTotal;
  return (
    <section className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="h-72 rounded-lg border border-slate-200 bg-slate-100 md:h-96" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-1 text-sm text-slate-600">
              SKU: {product.sku} • Category: {product.category}
            </p>

            {!isB2B ? (
              <div className="mt-5">
                <div className="text-3xl font-extrabold text-slate-900">
                  Rp {formatRp(product.price_b2c)}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    className="rounded-md border border-slate-300 bg-white p-2 hover:bg-slate-50"
                    onClick={() => setB2cQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={b2cQty}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setB2cQty(Number.isFinite(next) ? Math.max(1, Math.floor(next)) : 1);
                    }}
                    className="w-20 rounded-md border border-slate-300 px-2 py-2 text-center text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                  />
                  <button
                    type="button"
                    className="rounded-md border border-slate-300 bg-white p-2 hover:bg-slate-50"
                    onClick={() => setB2cQty((q) => q + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addBulk(product.id, b2cQty);
                  }}
                  className="mt-4 rounded-lg bg-[#00FF00] px-5 py-3 text-sm font-bold text-slate-900 hover:brightness-95"
                >
                  Add to Cart
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h2 className="text-sm font-semibold text-slate-900">Tiered Pricing</h2>
                  <div className="mt-2 space-y-2">
                    {product.price_tiers
                      .slice()
                      .sort((a, b) => a.min_qty - b.min_qty)
                      .map((tier, idx, arr) => {
                        const next = arr[idx + 1];
                        const label = next
                          ? `Buy ${tier.min_qty}-${next.min_qty - 1}`
                          : `Buy ${tier.min_qty}+`;
                        const isActive = activeTier?.min_qty === tier.min_qty;

                        return (
                          <div
                            key={`${tier.min_qty}-${tier.price}`}
                            className={[
                              "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                              isActive
                                ? "border-[#00FF00]/50 bg-[#00FF00]/10"
                                : "border-slate-200 bg-white",
                            ].join(" ")}
                          >
                            <span className="font-medium text-slate-700">{label}</span>
                            <span className="font-semibold text-slate-900">
                              Rp {formatRp(tier.price)}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <h2 className="text-sm font-semibold text-slate-900">Variant Matrix</h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[520px] text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                          <th className="px-2 py-2">Variant</th>
                          <th className="px-2 py-2">Available Stock</th>
                          <th className="px-2 py-2 text-right">Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {product.variants.map((variant) => {
                          const qty = variantQtyById[variant.id] ?? 0;
                          return (
                            <tr key={variant.id} className="border-b border-slate-100">
                              <td className="px-2 py-3 font-medium text-slate-800">
                                {variant.name}
                              </td>
                              <td className="px-2 py-3 text-slate-600">
                                {variant.stock.toLocaleString()} pcs
                              </td>
                              <td className="px-2 py-3 text-right">
                                <input
                                  type="number"
                                  min={0}
                                  max={variant.stock}
                                  value={qty}
                                  onChange={(e) => {
                                    const next = Number(e.target.value);
                                    const safe =
                                      Number.isFinite(next) && next > 0
                                        ? Math.min(variant.stock, Math.floor(next))
                                        : 0;
                                    setVariantQtyById((prev) => ({
                                      ...prev,
                                      [variant.id]: safe,
                                    }));
                                  }}
                                  className="w-20 rounded-md border border-slate-300 px-2 py-1 text-right outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Total Pieces</span>
                    <span className="font-semibold text-slate-900">
                      {totalRequested.toLocaleString()} pcs
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600">Applied Unit Price</span>
                    <span className="font-semibold text-slate-900">
                      Rp {formatRp(b2bUnitPrice)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-base">
                    <span className="font-semibold text-slate-700">Estimated Subtotal</span>
                    <span className="font-bold text-slate-900">
                      Rp {formatRp(b2bSubtotal)}
                    </span>
                  </div>
                  {exceedsStock ? (
                    <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      Total requested quantity exceeds total available stock across branches.
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  disabled={totalRequested <= 0 || exceedsStock}
                  onClick={() => {
                    for (const v of product.variants) {
                      const q = variantQtyById[v.id] ?? 0;
                      if (q > 0) {
                        addBulk(product.id, q, v.id);
                      }
                    }
                  }}
                  className="w-full rounded-lg bg-[#00FF00] px-5 py-3 text-sm font-bold text-slate-900 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Bulk Add to Cart
                </button>
              </div>
            )}

            <div className="mt-6 rounded-xl border border-gray-200 p-4">
              <div className="mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#00B300]" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Ketersediaan Cabang
                </h2>
              </div>

              <div className="grid gap-2">
                {Object.entries(product.stock).map(([branch, qty]) => {
                  const prettyBranch = branch
                    .replaceAll("_", " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase());

                  const availability =
                    qty > 0
                      ? {
                          text: `Tersedia: ${qty.toLocaleString()} pcs`,
                          cls: "text-emerald-600",
                        }
                      : {
                          text: "Habis",
                          cls: "text-red-600",
                        };

                  return (
                    <div
                      key={branch}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                    >
                      <div className="flex items-center gap-2 text-slate-700">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium">{prettyBranch}</span>
                      </div>
                      <span className={`text-sm font-semibold ${availability.cls}`}>
                        {availability.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[#00C700]" />
              <h2 className="text-sm font-semibold text-slate-900">
                Stock Availability by Branch
              </h2>
            </div>
            <div className="space-y-2 text-sm">
              {Object.entries(product.stock).map(([branch, qty]) => (
                <div
                  key={branch}
                  className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2"
                >
                  <span className="text-slate-600">
                    {branch
                      .replaceAll("_", " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {qty.toLocaleString()} pcs
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
              <span className="font-semibold text-slate-700">Total Available</span>
              <span className="font-bold text-slate-900">
                {availableTotal.toLocaleString()} pcs
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

