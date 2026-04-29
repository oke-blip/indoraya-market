import type { TierLevel } from "@/lib/types/indoraya";

export const tierLevels: TierLevel[] = ["Gold", "Silver", "Bronze"];

export const tierCopy: Record<TierLevel, { description: string }> = {
  Gold: { description: "Priority reseller tier with best wholesale margins." },
  Silver: { description: "Standard reseller tier with tiered quantity pricing." },
  Bronze: { description: "Entry tier reseller with basic wholesale pricing." },
};

