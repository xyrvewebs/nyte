import type { Tier } from "@nyte/shared";

export const TIER_LABELS: Record<Tier, string> = {
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
  diamond: "Diamond",
};

export const TIER_TEXT_CLASS: Record<Tier, string> = {
  silver: "text-nyte-tier-silver",
  gold: "text-nyte-tier-gold",
  platinum: "text-nyte-tier-platinum",
  diamond: "text-nyte-tier-diamond",
};

export const TIER_BORDER_CLASS: Record<Tier, string> = {
  silver: "border-nyte-tier-silver/40",
  gold: "border-nyte-tier-gold/40",
  platinum: "border-nyte-tier-platinum/40",
  diamond: "border-nyte-tier-diamond/40",
};

export const TIER_GLOW_CLASS: Record<Tier, string> = {
  silver: "shadow-[0_0_30px_-10px_rgba(199,203,209,0.5)]",
  gold: "shadow-[0_0_30px_-10px_rgba(212,175,55,0.5)]",
  platinum: "shadow-[0_0_30px_-10px_rgba(159,179,200,0.5)]",
  diamond: "shadow-[0_0_30px_-10px_rgba(191,227,240,0.5)]",
};
