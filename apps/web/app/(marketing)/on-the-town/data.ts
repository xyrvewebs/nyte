export type PackageItemType = "event" | "store" | "product";

export type CatalogItem = {
  id: string;
  type: PackageItemType;
  name: string;
  tagline: string;
  description: string;
  price: number;
  meta: string;
  photoSeed: string;
};

// One representative item per category, per the "NYTE on the Town" MVP UAT —
// a full catalog is explicitly out of scope, this just has to demonstrate
// event + store + product combining into one package.
export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "evt-diamond-soiree",
    type: "event",
    name: "Diamond Rooftop Soirée",
    tagline: "Ticketed event",
    description:
      "A members-only rooftop night with a live DJ and a curated cocktail menu, skyline views included.",
    price: 120,
    meta: "Sat, Sept 12 · 9:00 PM · The Aerie Rooftop",
    photoSeed: "nyte-event-diamond-soiree",
  },
  {
    id: "str-noir-gold-lounge",
    type: "store",
    name: "Noir & Gold Lounge",
    tagline: "VIP table reservation",
    description:
      "A reserved VIP table for four, bottle-service minimum waived for members — no waiting at the rope.",
    price: 250,
    meta: "VIP table for 4 · Deposit applied to your tab",
    photoSeed: "nyte-store-noir-gold",
  },
  {
    id: "prd-signature-flask",
    type: "product",
    name: "NYTE Signature Gold Flask",
    tagline: "Members' merch",
    description: "An engraved stainless flask with the NYTE gold crest — a keepsake from the night.",
    price: 45,
    meta: "6 oz · Gift-boxed",
    photoSeed: "nyte-product-flask",
  },
];

export const TYPE_LABEL: Record<PackageItemType, string> = {
  event: "Event",
  store: "Store",
  product: "Product",
};

// Nice-to-have from the UAT doc: recommend the product as a cheaper add-on
// (an arbitrary promo price, distinct from its regular catalog price above)
// when it isn't already part of the package.
export const UPSELL = {
  itemId: "prd-signature-flask",
  promoPrice: 25,
};
