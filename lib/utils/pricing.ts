export function formatRp(n: number) {
  return n.toLocaleString("id-ID");
}

export function sumStock(stock: Record<string, number>) {
  return Object.values(stock).reduce((sum, n) => sum + n, 0);
}

export function getApplicableTier(
  tiers: Array<{ min_qty: number; price: number }>,
  qty: number
) {
  const sorted = [...tiers].sort((a, b) => a.min_qty - b.min_qty);
  let best = sorted[0];
  for (const t of sorted) {
    if (qty >= t.min_qty) best = t;
  }
  return best;
}

export function getEffectiveMOQ(product: {
  moq?: number;
  price_tiers: Array<{ min_qty: number; price: number }>;
}) {
  if (typeof product.moq === "number") return product.moq;
  const firstTier = product.price_tiers
    ?.slice()
    ?.sort((a, b) => a.min_qty - b.min_qty)?.[0];
  return firstTier?.min_qty ?? 1;
}

