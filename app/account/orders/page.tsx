"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PackageOpen, Star, Truck } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { formatRp } from "@/lib/utils/pricing";

type ReviewDraft = {
  rating: number;
  comment: string;
  submitted: boolean;
};

export default function AccountOrdersPage() {
  const orderHistory = useCartStore((s) => s.orderHistory);
  const products = useMockDataStore((s) => s.products);
  const [activeTab, setActiveTab] = useState<"ONGOING" | "DONE" | "CANCELLED">("ONGOING");

  const [openReviewKey, setOpenReviewKey] = useState<string | null>(null);
  const [openTrackingOrderId, setOpenTrackingOrderId] = useState<string | null>(null);
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, ReviewDraft>>({});

  const productById = useMemo(() => {
    const map = new Map<string, (typeof products)[number]>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const setDraft = (key: string, patch: Partial<ReviewDraft>) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [key]: {
        rating: prev[key]?.rating ?? 0,
        comment: prev[key]?.comment ?? "",
        submitted: prev[key]?.submitted ?? false,
        ...patch,
      },
    }));
  };

  const filteredOrders = useMemo(
    () => orderHistory.filter((order) => order.status === activeTab),
    [orderHistory, activeTab]
  );

  const tabClass = (tab: "ONGOING" | "DONE" | "CANCELLED") =>
    [
      "rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
      activeTab === tab
        ? "border-[#00FF00] text-[#00B000] bg-[#00FF00]/10"
        : "border-slate-200 text-slate-600 hover:border-[#00FF00]/40 hover:text-slate-900",
    ].join(" ");

  const statusPill = (status: "ONGOING" | "DONE" | "CANCELLED") => {
    if (status === "DONE") {
      return (
        <span className="inline-flex w-fit rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
          Selesai
        </span>
      );
    }
    if (status === "CANCELLED") {
      return (
        <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">
          Dibatalkan
        </span>
      );
    }
    return (
      <span className="inline-flex w-fit rounded-full bg-[#00FF00]/15 px-3 py-1 text-sm font-semibold text-[#00A000]">
        Sedang Berjalan
      </span>
    );
  };

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pesanan Saya</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau riwayat transaksi dan berikan ulasan untuk produk yang sudah diterima.
          </p>
        </div>

        <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button type="button" onClick={() => setActiveTab("ONGOING")} className={tabClass("ONGOING")}>
            Sedang Berjalan
          </button>
          <button type="button" onClick={() => setActiveTab("DONE")} className={tabClass("DONE")}>
            Selesai
          </button>
          <button type="button" onClick={() => setActiveTab("CANCELLED")} className={tabClass("CANCELLED")}>
            Dibatalkan
          </button>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#00FF00]/15">
              <PackageOpen className="h-8 w-8 text-[#00C700]" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">Belum ada pesanan</h2>
            <p className="mt-2 text-sm text-slate-600">
              Tidak ada pesanan pada tab ini. Mulai belanja untuk membuat pesanan baru.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-xl bg-[#00FF00] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#00DD00]"
            >
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div>
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="mb-4 rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Order #{order.id}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString("id-ID")}
                    </div>
                  </div>
                  {statusPill(order.status)}
                </div>

                <div className="mt-4 space-y-3">
                  {order.lines.map((line) => {
                    const product = productById.get(line.productId);
                    if (!product) return null;

                    const reviewKey = `${order.id}::${line.productId}::${line.variantId ?? "all"}`;
                    const draft = reviewDrafts[reviewKey] ?? {
                      rating: 0,
                      comment: "",
                      submitted: false,
                    };
                    const linePrice =
                      line.quantity *
                      (line.variantId
                        ? product.price_b2c
                        : product.price_b2c);

                    return (
                      <div
                        key={reviewKey}
                        className="rounded-lg border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-14 rounded-lg bg-slate-200" />
                            <div>
                              <div className="text-sm font-semibold text-slate-900">
                                {product.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                Qty {line.quantity}
                                {line.variantId ? ` • Varian ${line.variantId}` : ""}
                              </div>
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-slate-900">
                            Rp {formatRp(linePrice)}
                          </div>
                        </div>

                        {draft.submitted ? (
                          <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                            Ulasan berhasil dikirim! Terima kasih.
                          </div>
                        ) : null}

                        {order.status === "DONE" ? (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenReviewKey((prev) => (prev === reviewKey ? null : reviewKey))
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Star className="h-3.5 w-3.5" />
                              Beri Ulasan
                            </button>
                          </div>
                        ) : null}

                        {order.status === "DONE" && openReviewKey === reviewKey && !draft.submitted ? (
                          <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, idx) => {
                                const current = idx + 1;
                                const active = draft.rating >= current;
                                return (
                                  <button
                                    key={current}
                                    type="button"
                                    onClick={() => setDraft(reviewKey, { rating: current })}
                                    className="rounded p-1"
                                  >
                                    <Star
                                      className={[
                                        "h-5 w-5",
                                        active
                                          ? "fill-yellow-400 text-yellow-400"
                                          : "text-slate-300",
                                      ].join(" ")}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                            <textarea
                              value={draft.comment}
                              onChange={(e) =>
                                setDraft(reviewKey, { comment: e.target.value })
                              }
                              rows={3}
                              placeholder="Tulis pengalaman belanja kamu..."
                              className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setDraft(reviewKey, { submitted: true });
                                setOpenReviewKey(null);
                              }}
                              className="mt-3 rounded-lg bg-[#00FF00] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#00DD00]"
                            >
                              Kirim Ulasan
                            </button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {order.status === "ONGOING" ? (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTrackingOrderId((prev) =>
                          prev === order.id ? null : order.id
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Truck className="h-4 w-4" />
                      Lacak Pengiriman
                    </button>

                    {openTrackingOrderId === order.id ? (
                      <div className="mt-4 space-y-0">
                        <div className="flex gap-3">
                          <div className="mt-1 h-3 w-3 rounded-full bg-emerald-500" />
                          <div className="pb-4 text-sm text-slate-700 border-l border-slate-200 pl-3">
                            Pesanan Dibuat
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <div className="mt-1 h-3 w-3 rounded-full bg-emerald-500" />
                          <div className="pb-4 text-sm text-slate-700 border-l border-slate-200 pl-3">
                            Diproses Gudang
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <div className="mt-1 h-3 w-3 rounded-full bg-[#00FF00] animate-pulse" />
                          <div className="pb-4 text-sm font-semibold text-slate-800 border-l border-slate-200 pl-3">
                            Diserahkan ke Kurir
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <div className="mt-1 h-3 w-3 rounded-full bg-slate-300" />
                          <div className="text-sm text-slate-500 pl-3">Dalam Perjalanan</div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                  <span className="text-sm font-semibold text-slate-700">Grand Total</span>
                  <span className="text-lg font-bold text-slate-900">
                    Rp {formatRp(order.details.grandTotal)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
