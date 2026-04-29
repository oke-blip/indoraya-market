"use client";

import { useEffect } from "react";
import { CheckCircle } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";

export function GlobalCartToast() {
  const isToastOpen = useCartStore((s) => s.isToastOpen);
  const closeToast = useCartStore((s) => s.closeToast);

  useEffect(() => {
    if (!isToastOpen) return;
    const t = window.setTimeout(() => closeToast(), 2500);
    return () => window.clearTimeout(t);
  }, [isToastOpen, closeToast]);

  return (
    <div className="fixed top-6 left-1/2 z-[9999] -translate-x-1/2 transform pointer-events-none">
      <div
        className={[
          "bg-white px-6 py-3 rounded-full shadow-2xl border border-gray-100 flex items-center gap-3 transition-all duration-300 ease-out",
          isToastOpen ? "translate-y-0 opacity-100" : "-translate-y-12 opacity-0",
        ].join(" ")}
      >
        <CheckCircle className="text-[#00FF00] w-5 h-5" />
        <span className="text-sm font-medium text-slate-800">
          Berhasil ditambahkan ke keranjang
        </span>
      </div>
    </div>
  );
}
