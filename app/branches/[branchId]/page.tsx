"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp } from "@/lib/utils/pricing";

function formatBranchName(id: string) {
  return id
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function BranchCatalogPage({
  params,
}: {
  params: Promise<{ branchId: string }>;
}) {
  const { branchId } = use(params);
  const branches = useMockDataStore((s) => s.branches);
  const products = useMockDataStore((s) => s.products);
  const addBulk = useCartStore((s) => s.addBulk);

  const branch = useMemo(
    () => branches.find((b) => b.id === branchId),
    [branches, branchId]
  );

  const availableProducts = useMemo(
    () => products.filter((p) => (p.stock[branchId] ?? 0) > 0),
    [products, branchId]
  );

  const title = branch ? `Katalog ${branch.name}` : `Katalog ${formatBranchName(branchId)}`;

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Link
            href="/branches"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Cabang
          </Link>

          <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-black text-slate-900 md:text-3xl">{title}</h1>
              <p className="mt-1 text-sm text-slate-600">
                Produk yang tersedia saat ini di cabang ini.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#00FF00]/15 px-3 py-1 text-xs font-semibold text-[#008F00]">
              <MapPin className="h-3.5 w-3.5" />
              {availableProducts.length} produk tersedia
            </div>
          </div>
        </div>

        <div className="mt-6">
          {availableProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Belum Ada Stok di Cabang Ini</h2>
              <p className="mt-2 text-sm text-slate-600">
                Coba cek cabang lain untuk melihat produk yang tersedia.
              </p>
              <Link
                href="/branches"
                className="mt-5 inline-flex rounded-lg bg-[#00FF00] px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-[#00DD00]"
              >
                Lihat Cabang Lain
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
              {availableProducts.map((product) => {
                const wholesaleFrom =
                  product.price_tiers.slice().sort((a, b) => a.price - b.price)[0]?.price ??
                  product.price_b2b;

                return (
                  <article
                    key={product.id}
                    className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <div className="aspect-square rounded-xl bg-gray-50 p-4">
                      <img
                        src={`https://via.placeholder.com/400x400?text=${encodeURIComponent(product.name)}`}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="mt-3 text-xs text-slate-500">{product.category}</div>
                    <h3 className="mt-1 line-clamp-2 min-h-[40px] text-sm font-semibold text-gray-800">
                      {product.name}
                    </h3>
                    <div className="mt-3 text-xl font-bold text-slate-900">
                      Rp {formatRp(product.price_b2c)}
                    </div>
                    <div className="mt-2 inline-flex rounded-full bg-[#00FF00]/12 px-2.5 py-1 text-xs font-semibold text-[#00A800]">
                      Wholesale from Rp {formatRp(wholesaleFrom)}
                    </div>
                    <div className="mt-2 text-xs text-slate-600">
                      Stok Cabang: {(product.stock[branchId] ?? 0).toLocaleString()} pcs
                    </div>
                    <div className="mt-3">
                      <Link
                        href={`/product/${product.id}`}
                        className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
                      >
                        Detail
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addBulk(product.id, 1);
                      }}
                      className="mt-4 w-full rounded-xl bg-[#00FF00] px-3 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#00DD00]"
                    >
                      Add to Cart
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
