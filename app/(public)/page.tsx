"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Smartphone,
  Cable,
  BatteryCharging,
  Shield,
  Headphones,
  MapPin,
  BadgePercent,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp } from "@/lib/utils/pricing";

const promoSlides = [
  {
    title: "Deals to New iPhone 17 Case",
    subtitle: "Exclusive accessories campaign with high stock and fast shipping.",
    cta: "Shop Case Deals",
    image: "https://via.placeholder.com/1200x500",
  },
  {
    title: "WHOLESALE REGISTRATION OPEN",
    subtitle: "Unlock reseller margin, tiered pricing, and bulk ordering tools.",
    cta: "Become Master Dealer",
    image: "https://via.placeholder.com/1200x500",
  },
  {
    title: "FREE PICKUP AT ROXY BRANCH",
    subtitle: "Order online, pickup same-day from nearby branch inventory.",
    cta: "Check Pickup Stock",
    image: "https://via.placeholder.com/1200x500",
  },
];

const SORT_VALUES = [
  "best_sellers",
  "price_low_high",
  "price_high_low",
  "newest",
] as const;

type SortBy = (typeof SORT_VALUES)[number];

const BRANCH_VALUES = [
  "all",
  "cabang_roxy",
  "cabang_cempaka",
  "gudang_pusat",
] as const;

type BranchFilter = (typeof BRANCH_VALUES)[number];

const CATEGORY_CHIPS = [
  { name: "All", icon: BadgePercent, value: "all" },
  { name: "Cases", icon: Smartphone, value: "Case" },
  { name: "Cables", icon: Cable, value: "Cable" },
  { name: "Chargers", icon: BatteryCharging, value: "Charger" },
  { name: "Screen Protectors", icon: Shield, value: "Screen Protector" },
  { name: "Audio", icon: Headphones, value: "Earbuds Case" },
] as const;

const ALLOWED_CATEGORIES = new Set<string>(
  CATEGORY_CHIPS.map((c) => c.value).filter((v) => v !== "all")
);

function parseSortParam(v: string | null): SortBy {
  if (v && (SORT_VALUES as readonly string[]).includes(v)) return v as SortBy;
  return "best_sellers";
}

function parseBranchParam(v: string | null): BranchFilter {
  if (v && (BRANCH_VALUES as readonly string[]).includes(v)) return v as BranchFilter;
  return "all";
}

function parseCategoryParam(v: string | null): string {
  if (!v || v === "all") return "all";
  if (ALLOWED_CATEGORIES.has(v)) return v;
  return "all";
}

function buildBrowseQueryString(filters: {
  q: string;
  sort: SortBy;
  branch: BranchFilter;
  cat: string;
}) {
  const usp = new URLSearchParams();
  const q = filters.q.trim();
  if (q) usp.set("q", q);
  if (filters.sort !== "best_sellers") usp.set("sort", filters.sort);
  if (filters.branch !== "all") usp.set("branch", filters.branch);
  if (filters.cat !== "all") usp.set("cat", filters.cat);
  return usp.toString();
}

function HomePageFallback() {
  return (
    <section className="space-y-8">
      <div className="h-[280px] animate-pulse rounded-2xl bg-slate-200 md:h-[420px]" />
      <div className="h-14 animate-pulse rounded-xl bg-slate-200" />
      <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    </section>
  );
}

function HomePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const lastPushedRef = useRef<string | null>(null);
  const skipNextUrlPushRef = useRef(false);

  const products = useMockDataStore((s) => s.products);
  const addBulk = useCartStore((s) => s.addBulk);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? ""
  );
  const [debouncedSearch, setDebouncedSearch] = useState(() =>
    searchQuery.trim()
  );

  const [sortBy, setSortBy] = useState<SortBy>(() =>
    parseSortParam(searchParams.get("sort"))
  );
  const [branchFilter, setBranchFilter] = useState<BranchFilter>(() =>
    parseBranchParam(searchParams.get("branch"))
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(() =>
    parseCategoryParam(searchParams.get("cat"))
  );

  const activeSlide = promoSlides[activeSlideIdx];

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => window.clearTimeout(t);
  }, [searchQuery]);

  // Sync URL → state (back/forward, shared links, external navigation).
  useEffect(() => {
    const incoming = searchParams.toString();
    if (lastPushedRef.current !== null && incoming === lastPushedRef.current) {
      return;
    }
    lastPushedRef.current = incoming;
    skipNextUrlPushRef.current = true;

    const nextQ = searchParams.get("q") ?? "";
    setSearchQuery(nextQ);
    setDebouncedSearch(nextQ.trim());
    setSortBy(parseSortParam(searchParams.get("sort")));
    setBranchFilter(parseBranchParam(searchParams.get("branch")));
    setCategoryFilter(parseCategoryParam(searchParams.get("cat")));
  }, [searchParams]);

  // Sync filters → URL (search uses debounced q for typing; URL navigation snaps immediately).
  useEffect(() => {
    if (skipNextUrlPushRef.current) {
      skipNextUrlPushRef.current = false;
      return;
    }

    const qs = buildBrowseQueryString({
      q: debouncedSearch,
      sort: sortBy,
      branch: branchFilter,
      cat: categoryFilter,
    });

    if (qs === searchParams.toString()) return;

    lastPushedRef.current = qs;
    const href = qs ? `${pathname}?${qs}` : pathname;
    router.replace(href, { scroll: false });
  }, [
    debouncedSearch,
    sortBy,
    branchFilter,
    categoryFilter,
    pathname,
    router,
    searchParams,
  ]);

  const goPrevSlide = useCallback(() => {
    setActiveSlideIdx(
      (i) => (i - 1 + promoSlides.length) % promoSlides.length
    );
  }, []);

  const goNextSlide = useCallback(() => {
    setActiveSlideIdx((i) => (i + 1) % promoSlides.length);
  }, []);

  useEffect(() => {
    if (carouselPaused) return;
    const id = window.setInterval(goNextSlide, 5500);
    return () => window.clearInterval(id);
  }, [carouselPaused, goNextSlide]);

  const smartProducts = useMemo(() => {
    let rows = [...products];

    if (categoryFilter !== "all") {
      rows = rows.filter((p) => p.category === categoryFilter);
    }

    if (branchFilter !== "all") {
      rows = rows.filter((p) => (p.stock[branchFilter] ?? 0) > 0);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "price_low_high":
        rows.sort((a, b) => a.price_b2c - b.price_b2c);
        break;
      case "price_high_low":
        rows.sort((a, b) => b.price_b2c - a.price_b2c);
        break;
      case "newest":
        rows.sort((a, b) => (a.date_added < b.date_added ? 1 : -1));
        break;
      case "best_sellers":
      default:
        rows.sort((a, b) => b.sales_volume_30d - a.sales_volume_30d);
        break;
    }

    return rows;
  }, [products, categoryFilter, branchFilter, searchQuery, sortBy]);

  const featured = useMemo(() => smartProducts.slice(0, 8), [smartProducts]);
  const cheapestDeals = useMemo(
    () => [...products].sort((a, b) => a.price_b2c - b.price_b2c).slice(0, 4),
    [products]
  );

  const branchLabel: Record<string, string> = {
    gudang_pusat: "Gudang Pusat",
    cabang_roxy: "Roxy",
    cabang_cempaka: "Cempaka Mas",
  };

  const clearAllFilters = useCallback(() => {
    setSearchQuery("");
    setSortBy("best_sellers");
    setBranchFilter("all");
    setCategoryFilter("all");
  }, []);

  return (
    <section className="space-y-8">
      <div
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
      >
        <div className="relative h-[280px] w-full md:h-[420px]">
          <img
            src={activeSlide.image}
            alt={activeSlide.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-slate-900/30" />
          <div className="absolute inset-0 p-6 md:p-10">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center rounded-full bg-[#00FF00]/15 px-3 py-1 text-xs font-semibold text-[#00FF00]">
                Promo Highlight
              </div>
              <h1 className="text-3xl font-black leading-tight text-white md:text-5xl">
                {activeSlide.title}
              </h1>
              <p className="mt-3 text-sm text-slate-200 md:text-base">
                {activeSlide.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="rounded-lg bg-[#00FF00] px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:brightness-95"
                >
                  {activeSlide.cta}
                </button>
                <Link
                  href="/register"
                  className="rounded-lg bg-[#FF0000] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-95"
                >
                  Register Dealer
                </Link>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={goPrevSlide}
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-900/50 text-white backdrop-blur-sm transition hover:bg-slate-900/70"
            aria-label="Previous promo"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNextSlide}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-900/50 text-white backdrop-blur-sm transition hover:bg-slate-900/70"
            aria-label="Next promo"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 md:left-6 md:translate-x-0">
            {promoSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveSlideIdx(idx)}
                className={[
                  "h-2.5 rounded-full transition-all",
                  activeSlideIdx === idx
                    ? "w-8 bg-[#00FF00]"
                    : "w-2.5 bg-white/70 hover:bg-white",
                ].join(" ")}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          {carouselPaused ? (
            <div className="absolute right-4 top-4 rounded-full bg-slate-900/55 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
              Paused
            </div>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, SKU, or category..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
          >
            <option value="best_sellers">Sort: Best Sellers</option>
            <option value="price_low_high">Sort: Price Low to High</option>
            <option value="price_high_low">Sort: Price High to Low</option>
            <option value="newest">Sort: Newest</option>
          </select>

          <select
            value={branchFilter}
            onChange={(e) =>
              setBranchFilter(e.target.value as BranchFilter)
            }
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30"
          >
            <option value="all">Branch: All</option>
            <option value="cabang_roxy">Branch: Roxy</option>
            <option value="cabang_cempaka">Branch: Cempaka Mas</option>
            <option value="gudang_pusat">Branch: Gudang Pusat</option>
          </select>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className="text-sm font-semibold text-slate-500 hover:text-[#00FF00]"
          >
            Reset category
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {CATEGORY_CHIPS.map((cat) => {
            const Icon = cat.icon;
            const active = categoryFilter === cat.value;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={[
                  "group rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
                  active
                    ? "border-[#00FF00]/50 ring-2 ring-[#00FF00]/20"
                    : "border-slate-200 hover:border-[#00FF00]/40",
                ].join(" ")}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={[
                      "rounded-lg p-2 transition",
                      active
                        ? "bg-[#00FF00]/15"
                        : "bg-slate-100 group-hover:bg-[#00FF00]/15",
                    ].join(" ")}
                  >
                    <Icon className="h-5 w-5 text-slate-700 group-hover:text-[#00CC00]" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#00CC00]" />
                </div>
                <div className="mt-4 text-sm font-semibold text-slate-900">
                  {cat.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Smart Product Feed</h2>
          <div className="text-sm text-slate-500">
            {smartProducts.length} products found
          </div>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00FF00]/15">
              <PackageSearch className="h-7 w-7 text-[#00A800]" />
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              No products match your filters
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try widening your search, switching branches, or picking another
              category. You can reset everything in one tap.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-lg bg-[#00FF00] px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:brightness-95"
              >
                Clear all filters
              </button>
              <Link
                href="/"
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Refresh home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {featured.map((product) => {
              const wholesaleFrom =
                product.price_tiers.slice().sort((a, b) => a.price - b.price)[0]
                  ?.price ?? product.price_b2b;
              const availableBranches = Object.entries(product.stock)
                .filter(([, qty]) => qty > 0)
                .map(([k]) => branchLabel[k] ?? k);
              const branchSummary =
                availableBranches.length > 0
                  ? availableBranches.slice(0, 2).join(", ") +
                    (availableBranches.length > 2
                      ? ` +${availableBranches.length - 2}`
                      : "")
                  : "No branch stock";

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
                    Available: {branchSummary}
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

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-[#00FF00]/15 p-2">
              <MapPin className="h-5 w-5 text-[#00B300]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Pickup near you at Roxy Branch
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Enable location and find nearest inventory for same-day pickup.
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Link
              href="/branches"
              className="rounded-lg bg-[#00FF00] px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:brightness-95"
            >
              Check Branch Inventory
            </Link>
            <Link
              href="/branches"
              className="rounded-lg border-2 border-[#00FF00]/60 bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-[#00FF00]/10"
            >
              Set Location for Pickup
            </Link>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Cheapest Deals</h2>
          <div className="text-sm text-slate-500">Best value picks</div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {cheapestDeals.map((product) => (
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
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm md:p-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              Unlock Wholesale Pricing!
            </h3>
            <p className="mt-2 text-sm text-slate-700 md:text-base">
              Register as a Master Dealer today and access tiered pricing, bulk
              order tools, and reseller-focused analytics.
            </p>
          </div>
          <Link
            href="/register"
            className="rounded-lg bg-[#FF0000] px-5 py-3 text-sm font-bold text-white transition hover:brightness-95"
          >
            Register as Master Dealer
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomePageContent />
    </Suspense>
  );
}
