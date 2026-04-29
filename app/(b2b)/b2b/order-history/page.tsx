"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

type MockOrder = {
  id: string;
  date: string;
  items: number;
  total: number;
  payment: "Manual Transfer" | "Tempo 14 Days" | "Tempo 30 Days" | "VA";
  status: "Pending Payment - Terms" | "Processing" | "Shipped" | "Completed";
};

const mockOrders: MockOrder[] = [
  {
    id: "ORD-B2B-1001",
    date: "2026-03-24",
    items: 120,
    total: 4200000,
    payment: "Tempo 14 Days",
    status: "Pending Payment - Terms",
  },
  {
    id: "ORD-B2B-1002",
    date: "2026-03-20",
    items: 80,
    total: 2750000,
    payment: "Manual Transfer",
    status: "Processing",
  },
  {
    id: "ORD-B2B-0998",
    date: "2026-03-13",
    items: 65,
    total: 1980000,
    payment: "VA",
    status: "Completed",
  },
];

function formatRp(n: number) {
  return n.toLocaleString("id-ID");
}

export default function B2BOrderHistoryPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

  const sortedOrders = useMemo(() => {
    return [...mockOrders].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, []);

  if (role !== "B2B_MASTER") return null;

  return (
    <section className="max-w-7xl mx-auto p-4 md:p-8 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
          Order History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Recent wholesale transactions for {user?.name ?? "reseller account"}.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="border-b border-slate-200 px-3 py-3 text-left text-xs font-semibold text-slate-600">
                  Order ID
                </th>
                <th className="border-b border-slate-200 px-3 py-3 text-left text-xs font-semibold text-slate-600">
                  Date
                </th>
                <th className="border-b border-slate-200 px-3 py-3 text-right text-xs font-semibold text-slate-600">
                  Items
                </th>
                <th className="border-b border-slate-200 px-3 py-3 text-right text-xs font-semibold text-slate-600">
                  Total
                </th>
                <th className="border-b border-slate-200 px-3 py-3 text-left text-xs font-semibold text-slate-600">
                  Payment
                </th>
                <th className="border-b border-slate-200 px-3 py-3 text-left text-xs font-semibold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedOrders.map((order) => (
                <tr key={order.id}>
                  <td className="border-b border-slate-100 px-3 py-3 text-sm font-semibold text-slate-900">
                    {order.id}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-sm text-slate-600">
                    {order.date}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-right text-sm text-slate-700">
                    {order.items}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-right text-sm font-semibold text-slate-900">
                    Rp {formatRp(order.total)}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-sm text-slate-700">
                    {order.payment}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-3 text-sm">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

