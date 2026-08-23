import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Standard shadcn cn() helper — separate from lib/cn.ts, which every
// existing NYTE component keeps using unchanged. This one is only for
// components pulled from the Watermelon registry into components/watermelon/.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
