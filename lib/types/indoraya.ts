export type Role = "GUEST" | "B2C_REGULAR" | "B2B_MASTER";

export type TierLevel = "Gold" | "Silver" | "Bronze";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Exclude<Role, "GUEST">;
  tierLevel?: TierLevel;
};

export type PriceTier = {
  min_qty: number;
  price: number; // Unit price (for B2B tier pricing)
};

export type Variant = {
  id: string;
  name: string;
  stock: number; // Combined stock across branches for this variant
};

export type StockByBranch = Record<string, number>;

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  image_url: string;

  // B2C pricing (single price view)
  price_b2c: number;

  // B2B pricing fields (tiered + derived for convenience)
  price_b2b: number; // fallback/derived lowest tier price for quick display
  price_tiers: PriceTier[];

  // Analytics fields (B2B dashboard)
  margin_percentage: number;
  sales_volume_30d: number;
  date_added: string; // ISO

  // Fulfillment data
  stock: StockByBranch; // totals per branch/warehouse
  variants: Variant[];

  // Wholesale constraints (optional for now)
  moq?: number; // Minimum Order Quantity for wholesale pricing/ordering
};

export type Branch = {
  id: string;
  name: string;
  address: string;
  // Dummy coordinates for distance simulation later
  lat: number;
  lng: number;
};

export type PaymentTerms = 14 | 30;

