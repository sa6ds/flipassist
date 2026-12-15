import type { Product } from "@/app/types";
import { calculateFee, type FeeOptions, type PlatformId } from "./fees";

/** Inventory platform names → fee-calculator platforms. */
const CALCULATOR_PLATFORM: Record<string, PlatformId> = {
  StockX: "stockx",
  Goat: "goat",
  eBay: "ebay",
  Grailed: "grailed",
  Mercari: "mercari",
};

/** Default assumptions when we only know the platform and price. */
const DEFAULT_OPTIONS: Omit<FeeOptions, "sale" | "ebayCategory"> = {
  shipping: 0,
  stockXLevel: "1",
  goatLocation: "United States (drop-off)",
  goatSellerRating: "90",
};

/** Human-readable note on what an estimate assumes, shown in the form. */
export const ESTIMATE_ASSUMPTIONS: Record<string, string> = {
  StockX: "StockX Level 1 (9% + 3% processing)",
  Goat: "GOAT, 90+ rating, US drop-off",
  eBay: "eBay standard final value fee",
  Grailed: "Grailed 9% commission",
  Mercari: "Mercari 10%",
  Depop: "Depop US payment processing (3.3% + $0.45)",
  OfferUp: "OfferUp shipped sale (12.9%, min $1.99)",
};

/** Estimated platform fees for a sale, or 0 if we can't tell. */
export function estimateFees(
  platform: string | null | undefined,
  salePrice: number | null | undefined,
  category?: string | null,
): number {
  if (!platform || salePrice == null || !(salePrice > 0)) return 0;
  const sale = salePrice;
  if (platform === "Depop") return round(sale * 0.033 + 0.45);
  if (platform === "OfferUp") return round(Math.max(sale * 0.129, 1.99));

  const id = CALCULATOR_PLATFORM[platform];
  if (!id) return 0;
  return round(
    calculateFee(id, {
      ...DEFAULT_OPTIONS,
      sale,
      ebayCategory:
        category === "Sneaker"
          ? "Select Clothing, Shoes & Accessories categories (Sneaker Fees)"
          : "Most categories",
    }),
  );
}

/** Fees for a product: what the user entered, else an estimate. */
export function feesOf(product: Product): {
  amount: number;
  estimated: boolean;
} {
  if (product.fees != null) return { amount: product.fees, estimated: false };
  return {
    amount: estimateFees(product.platform, product.salePrice, product.category),
    estimated: true,
  };
}

/** Net profit after purchase cost, fees and shipping; null if unsold. */
export function profitOf(product: Product): number | null {
  if (product.salePrice == null) return null;
  return round(
    product.salePrice -
      product.purchasePrice -
      feesOf(product).amount -
      (product.shippingCost ?? 0),
  );
}

const round = (n: number) => Math.round(n * 100) / 100;
