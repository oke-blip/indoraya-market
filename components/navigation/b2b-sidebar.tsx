import Link from "next/link";

const navItems: Array<{ href: string; label: string }> = [
  { href: "/b2b/dashboard", label: "Overview" },
  { href: "/b2b/dashboard", label: "Top Sales" },
  { href: "/b2b/dashboard", label: "High Margin Picks" },
  { href: "/b2b/dashboard", label: "New Arrivals" },
  { href: "/b2b/catalog", label: "Order Catalog" },
  { href: "/b2b/cart", label: "Cart" },
  { href: "/b2b/order-history", label: "Order History" },
  { href: "/b2b/settings", label: "Settings" },
];

export function B2BSidebar() {
  return (
    <aside className="border-r border-slate-200 bg-white">
      <div className="px-4 py-4">
        <div className="text-sm font-semibold">Reseller Portal</div>
        <div className="mt-1 text-xs text-slate-500">Gold Member (placeholder)</div>
      </div>

      <nav className="px-2 pb-4">
        <div className="flex flex-col gap-1">
          {navItems.map((item, idx) => (
            <Link
              key={`${item.href}-${idx}`}
              href={item.href}
              className="rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}

