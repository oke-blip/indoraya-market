"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Store, PhoneCall } from "lucide-react";
import { useMockDataStore } from "@/lib/stores/mockDataStore";

type UserPoint = { lat: number; lng: number };

function toRad(v: number) {
  return (v * Math.PI) / 180;
}

function distanceKm(a: UserPoint, b: UserPoint) {
  const earthKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const p =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) *
      Math.cos(toRad(b.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * earthKm * Math.atan2(Math.sqrt(p), Math.sqrt(1 - p));
}

export default function BranchesPage() {
  const branches = useMockDataStore((s) => s.branches);
  const [query, setQuery] = useState("");
  // Mock customer location (Jakarta area) for prototype "nearby".
  const [userPoint] = useState<UserPoint>({ lat: -6.1754, lng: 106.8272 });

  const visibleBranches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return branches
      .map((b) => ({
        ...b,
        distanceKm: distanceKm(userPoint, { lat: b.lat, lng: b.lng }),
      }))
      .filter(
        (b) =>
          !q ||
          b.name.toLowerCase().includes(q) ||
          b.address.toLowerCase().includes(q)
      )
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [branches, query, userPoint]);

  const nearest = visibleBranches[0];

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#00FF00]/15 px-3 py-1 text-xs font-semibold text-[#009F00]">
                <MapPin className="h-3.5 w-3.5" />
                Nearby Branch Finder
              </div>
              <h1 className="mt-3 text-2xl font-black text-slate-900 md:text-3xl">
                Cek Cabang Terdekat
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Cari cabang terdekat untuk pickup dan cek ketersediaan stok.
              </p>
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari cabang atau alamat..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30 md:w-[340px]"
            />
          </div>

          {nearest ? (
            <div className="mt-6 rounded-xl border border-[#00FF00]/30 bg-[#00FF00]/8 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#008900]">
                Branch Terdekat
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-base font-bold text-slate-900">{nearest.name}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {nearest.distanceKm.toFixed(1)} km
                </span>
              </div>
              <div className="mt-1 text-sm text-slate-600">{nearest.address}</div>
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleBranches.map((branch) => (
              <article
                key={branch.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-slate-100 p-2">
                      <Store className="h-4 w-4 text-slate-700" />
                    </div>
                    <h2 className="text-sm font-semibold text-slate-900">{branch.name}</h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                    {branch.distanceKm.toFixed(1)} km
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600">{branch.address}</p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Direction
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#00FF00] px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#00DD00]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Contact
                  </button>
                </div>
                <Link
                  href={`/branches/${branch.id}`}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-[#00FF00] px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#00DD00]"
                >
                  Lihat Etalase Cabang
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
