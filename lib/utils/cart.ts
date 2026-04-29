import type { Product } from "@/lib/types/indoraya";
import type { CartLine } from "@/lib/stores/cartStore";
import { getApplicableTier, getEffectiveMOQ } from "@/lib/utils/pricing";

export function buildProductMap(products: Product[]) {
  const map = new Map<string, Product>();
  for (const p of products) map.set(p.id, p);
  return map;
}

export function sumItemCount(cartLines: CartLine[]) {
  return cartLines.reduce((acc, line) => acc + line.quantity, 0);
}

export function sumQtyByProduct(cartLines: CartLine[]) {
  const acc: Record<string, number> = {};
  for (const line of cartLines) {
    acc[line.productId] = (acc[line.productId] ?? 0) + line.quantity;
  }
  return acc;
}

export function getMOQViolations(
  productById: Map<string, Product>,
  totalQtyByProduct: Record<string, number>,
  useTierFallback = false
) {
  const violations: Array<{ productId: string; moq: number; have: number }> = [];

  for (const [productId, totalQty] of Object.entries(totalQtyByProduct)) {
    const product = productById.get(productId);
    if (!product) continue;

    const moq = useTierFallback
      ? getEffectiveMOQ(product)
      : typeof product.moq === "number"
        ? product.moq
        : undefined;

    if (!moq) continue;
    if (totalQty < moq) {
      violations.push({ productId, moq, have: totalQty });
    }
  }

  return violations;
}

export function calculateSubtotal(
  cartLines: CartLine[],
  productById: Map<string, Product>,
  totalQtyByProduct: Record<string, number>,
  role: "B2B_MASTER" | "B2C"
) {
  let sum = 0;
  for (const line of cartLines) {
    const product = productById.get(line.productId);
    if (!product) continue;

    if (role === "B2B_MASTER") {
      const totalQty = totalQtyByProduct[line.productId] ?? 0;
      const tier = getApplicableTier(product.price_tiers, totalQty);
      sum += line.quantity * tier.price;
    } else {
      sum += line.quantity * product.price_b2c;
    }
  }
  return sum;
}

