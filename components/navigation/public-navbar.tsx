"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Package } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import { useCartStore } from "@/lib/stores/cartStore";

export function PublicNavbar() {
  const pathname = usePathname();
  const role = useAuthStore((s) => s.role);
  const [logoAvailable, setLogoAvailable] = useState(true);
  const cartHref = role === "B2B_MASTER" ? "/b2b/cart" : "/cart";
  const isOrdersActive = pathname.startsWith("/account/orders");
  const lines = useCartStore((s) => s.lines);
  const cartItemCount = Object.keys(lines).length;

  const linkClass = (href: string) =>
    [
      "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-[#00FF00]/10",
      pathname === href
        ? "text-[#00FF00]"
        : "text-slate-500 hover:text-[#00FF00]",
    ].join(" ");

  return (
    <header className="relative border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          {logoAvailable ? (
            <img
              src="/logo-indoraya.png"
              alt="INDORAYA Grosir"
              className="h-10 w-auto max-w-[190px] object-contain md:h-11"
              onError={() => setLogoAvailable(false)}
            />
          ) : (
            <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-bold tracking-wide text-slate-800">
              INDORAYA Grosir
            </div>
          )}
        </Link>

        <nav className="flex items-center gap-1 md:gap-2">
          <Link className={linkClass("/")} href="/">
            Home
          </Link>
          <Link className={[linkClass(cartHref), "flex items-center gap-2"].join(" ")} href={cartHref}>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Cart
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
              {cartItemCount}
            </span>
          </Link>
          <Link
            className={[
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-[#00FF00]/10 flex items-center gap-2",
              isOrdersActive ? "text-[#00FF00]" : "text-slate-500 hover:text-[#00FF00]",
            ].join(" ")}
            href="/account/orders"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            Pesanan Saya
          </Link>
          <Link className={linkClass("/login")} href="/login">
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}

