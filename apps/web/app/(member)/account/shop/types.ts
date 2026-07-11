import type { Json } from "@nyte/shared";
import type { Tier } from "@nyte/shared";

export type PublicVendor = {
  id: string;
  name: string;
  category: string | null;
  hours: Json | null;
  photo_urls: string[];
  tier_eligibility: Tier[];
  created_at: string;
};
