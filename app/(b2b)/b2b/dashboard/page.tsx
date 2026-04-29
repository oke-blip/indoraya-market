"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";

function parseISODate(iso: string) {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

export default function B2BDashboardPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const products = useMockDataStore((s) => s.products);
  const addBulk = useCartStore((s) => s.addBulk);

  // Per section per product quantity input.
  const [qtyByProductId, setQtyByProductId] = useState<Record<string, number>>(
    {}
  );

  // Simple role guard for the prototype.
  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

  if (role !== "B2B_MASTER") return null;

  const topSales = useMemo(() => {
    return [...products]
      .sort((a, b) => b.sales_volume_30d - a.sales_volume_30d)
      .slice(0, 6);
  }, [products]);

  const highMargin = useMemo(() => {
    return [...products]
      .sort((a, b) => b.margin_percentage - a.margin_percentage)
      .slice(0, 6);
  }, [products]);

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => parseISODate(b.date_added) - parseISODate(a.date_added))
      .slice(0, 6);
  }, [products]);

  const ProductRow = ({ product }: { product: (typeof products)[number] }) => {
    const qty = qtyByProductId[product.id] ?? 0;

    return (
      <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{product.name}</div>
          <div className="mt-1 text-xs text-slate-500">
            SKU: {product.sku}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-xs font-semibold text-brand-primary">
              Tier from Rp {product.price_tiers[0]?.price?.toLocaleString()}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              Stock:{" "}
              {Object.values(product.stock).reduce((sum, n) => sum + n, 0).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <input
              className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-sm outline-none focus:ring-2 focus:ring-brand-accent/40"
              type="number"
              min={0}
              value={qty}
              onChange={(e) => {
                const next = Number(e.target.value);
                setQtyByProductId((prev) => ({
                  ...prev,
                  [product.id]: Number.isFinite(next) ? next : 0,
                }));
              }}
            />
            <span className="text-xs text-slate-500">pcs</span>
          </div>

          <button
            className="rounded-lg bg-brand-accent px-3 py-2 text-xs font-semibold text-white hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
            onClick={() => addBulk(product.id, qty)}
            disabled={qty <= 0}
            type="button"
          >
            Bulk Add
          </button>
        </div>
      </div>
    );
  };

  const Section = ({
    title,
    subtitle,
    products,
  }: {
    title: string;
    subtitle?: string;
    products: typeof topSales;
  }) => {
    return (
      <Card
        title={
          <div className="flex items-baseline justify-between gap-3">
            <span>{title}</span>
            <span className="text-xs font-medium text-slate-500">
              {subtitle ?? ""}
            </span>
          </div>
        }
      >
        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="text-sm text-slate-500">No products.</div>
          ) : (
            products.map((p) => <ProductRow key={p.id} product={p} />)
          )}
        </div>
      </Card>
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h1 className="text-2xl font-bold text-brand-dark">
          Reseller Dashboard
        </h1>
        <div className="text-sm text-slate-600">
          Analytics driven by mock data (prototype)
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section
          title="Top Sales"
          subtitle="Highest 30D volume"
          products={topSales}
        />
        <Section
          title="High Margin"
          subtitle="Best margin %"
          products={highMargin}
        />
        <Section
          title="New Arrivals"
          subtitle="Latest added"
          products={newArrivals}
        />
      </div>
    </section>
  );
}
