"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "ORD-2026-00000000";

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-center p-4 md:p-8">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm md:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#00FF00]/15">
            <CheckCircle className="h-9 w-9 text-[#00C700]" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">Pesanan Berhasil Dibuat</h1>
          <p className="mt-2 text-sm text-slate-600">
            Terima kasih! Pesanan kamu sudah kami terima dan sedang diproses.
          </p>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="text-xs uppercase tracking-wide text-slate-500">Order ID</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">{orderId}</div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Kembali Belanja
            </Link>
            <Link
              href="/account/orders"
              className="rounded-xl bg-[#00FF00] px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-[#00DD00]"
            >
              Lihat Riwayat Pesanan
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function CheckoutSuccessFallback() {
  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-center p-4 md:p-8">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm md:p-10">
          <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-slate-200" />
          <div className="mx-auto mt-5 h-7 w-64 animate-pulse rounded bg-slate-200" />
          <div className="mx-auto mt-3 h-4 w-72 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    </section>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<CheckoutSuccessFallback />}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
