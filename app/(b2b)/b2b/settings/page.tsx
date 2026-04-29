"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

export default function B2BSettingsPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const user = useAuthStore((s) => s.user);

  const [emailNotif, setEmailNotif] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [preferredPayment, setPreferredPayment] = useState<
    "manual_transfer" | "tempo_14" | "tempo_30" | "va"
  >("manual_transfer");

  useEffect(() => {
    if (role !== "B2B_MASTER") router.replace("/login");
  }, [role, router]);

  if (role !== "B2B_MASTER") return null;

  return (
    <section className="max-w-4xl mx-auto p-4 md:p-8 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
          Reseller Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage account preferences for {user?.name ?? "B2B account"}.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Notification</h2>
          <div className="mt-3 space-y-3">
            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-700">Email notifications</span>
              <input
                type="checkbox"
                checked={emailNotif}
                onChange={(e) => setEmailNotif(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-700">Order status alerts</span>
              <input
                type="checkbox"
                checked={orderAlerts}
                onChange={(e) => setOrderAlerts(e.target.checked)}
              />
            </label>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Preferred Payment
          </h2>
          <div className="mt-3 space-y-2">
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="radio"
                name="payment"
                checked={preferredPayment === "manual_transfer"}
                onChange={() => setPreferredPayment("manual_transfer")}
              />
              Manual Bank Transfer
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="radio"
                name="payment"
                checked={preferredPayment === "tempo_14"}
                onChange={() => setPreferredPayment("tempo_14")}
              />
              Tempo 14 Days
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="radio"
                name="payment"
                checked={preferredPayment === "tempo_30"}
                onChange={() => setPreferredPayment("tempo_30")}
              />
              Tempo 30 Days
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="radio"
                name="payment"
                checked={preferredPayment === "va"}
                onChange={() => setPreferredPayment("va")}
              />
              Virtual Account
            </label>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            className="rounded-lg bg-[#00FF00] px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:brightness-95"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </section>
  );
}

