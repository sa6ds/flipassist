import type { ProductStatus } from "./types";

/** Inventory items allowed on the free plan. Keep in sync with firestore.rules. */
export const FREE_ITEM_LIMIT = 15;

/** Days a downgraded user has before their inventory is trimmed to the free limit. */
export const DOWNGRADE_GRACE_DAYS = 3;

export const PRODUCT_STATUSES: ProductStatus[] = ["Unlisted", "Listed", "Sold"];

export const PRODUCT_CATEGORIES = [
  "Sneaker",
  "Clothing",
  "Collectible",
] as const;

export const EXPENSE_CATEGORIES = [
  "Shipping supplies",
  "Subscriptions & software",
  "Travel & mileage",
  "Equipment",
  "Advertising",
  "Authentication & cleaning",
  "Other",
] as const;

export const PLATFORMS = [
  "StockX",
  "Goat",
  "eBay",
  "Grailed",
  "Depop",
  "OfferUp",
  "Mercari",
] as const;
