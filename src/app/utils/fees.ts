export type PlatformId = "goat" | "stockx" | "ebay" | "grailed" | "mercari";

export interface Platform {
  id: PlatformId;
  name: string;
  color: string;
  /** Whether the buyer covers shipping (so it isn't subtracted from profit). */
  buyerPaysShipping: boolean;
}

export const PLATFORMS: Platform[] = [
  { id: "goat", name: "GOAT", color: "bg-purple-500", buyerPaysShipping: true },
  {
    id: "stockx",
    name: "StockX",
    color: "bg-green-500",
    buyerPaysShipping: true,
  },
  { id: "ebay", name: "eBay", color: "bg-blue-500", buyerPaysShipping: false },
  {
    id: "grailed",
    name: "Grailed",
    color: "bg-slate-500",
    buyerPaysShipping: false,
  },
  {
    id: "mercari",
    name: "Mercari",
    color: "bg-red-500",
    buyerPaysShipping: false,
  },
];

/** StockX transaction fee by seller level; a 3% payment processing fee is added on top. */
export const STOCKX_LEVEL_FEES: Record<string, number> = {
  "1": 0.09,
  "2": 0.085,
  "3": 0.08,
  "4": 0.075,
  "5": 0.07,
};
const STOCKX_PROCESSING_FEE = 0.03;

const GOAT_SELLER_FEE = 0.029;
const GOAT_COMMISSION_BY_RATING: Record<string, number> = {
  "below 50": 0.25,
  "50-69": 0.2,
  "70-89": 0.15,
};
const GOAT_DEFAULT_COMMISSION = 0.095;

export const GOAT_LOCATION_FEES: Record<string, number> = {
  "United States (drop-off)": 0,
  "United States (prepaid shipping)": 5,
  "American Samoa": 35,
  "APO/FPO Pacific": 25,
  "APO/FPO Europe": 25,
  "APO/FPO United States": 25,
  "Mariana Islands": 15,
  "Puerto Rico": 8,
  "U.S. Virgin Islands": 15,
  Australia: 8,
  Austria: 6,
  Belgium: 6,
  Bulgaria: 12,
  "Canada (drop-off)": 0,
  "Canada (prepaid shipping)": 5,
  "Mainland China (drop-off)": 5,
  "Mainland China (prepaid shipping)": 10,
  Croatia: 12,
  Cyprus: 24,
  "Czech Republic": 6,
  Denmark: 10,
  Estonia: 12,
  Finland: 10,
  France: 6,
  "Germany (drop-off)": 2,
  "Germany (prepaid shipping)": 5,
  Greece: 12,
  Guam: 25,
  "Hong Kong (drop-off)": 5,
  "Hong Kong (prepaid shipping)": 10,
  Hungary: 12,
  Indonesia: 10,
  Ireland: 12,
  Italy: 8,
  "Japan (drop-off)": 5,
  "Japan (prepaid shipping)": 10,
  Latvia: 12,
  Lithuania: 12,
  Luxembourg: 10,
  "Malaysia (drop-off)": 8,
  "Malaysia (prepaid shipping)": 10,
  Malta: 24,
  Mexico: 5,
  "Netherlands (drop-off)": 3,
  "Netherlands (prepaid shipping)": 6,
  Philippines: 10,
  Poland: 6,
  Portugal: 12,
  Romania: 12,
  Singapore: 5,
  Slovakia: 6,
  Slovenia: 12,
  "South Korea": 5,
  Spain: 8,
  Sweden: 10,
  Taiwan: 5,
  Thailand: 10,
  "United Kingdom (drop-off)": 2,
  "United Kingdom (prepaid shipping)": 5,
  Other: 30,
};

/** eBay categories as [value used by ebayFee, label shown in the picker]. */
export const EBAY_CATEGORIES: [string, string][] = [
  ["Most categories", "Most categories"],
  ["Books & Magazines", "Books & Magazines"],
  ["Movies & TV", "Movies & TV"],
  ["Music", "Music"],
  ["Coins & Paper Money > Bullion", "Coins & Paper Money > Bullion"],
  [
    "Clothing, Shoes & Accessories > Women > Women's Bags & Handbags",
    "Women's Bags & Handbags",
  ],
  ["Jewelry & Watches", "Jewelry & Watches"],
  [
    "Jewelry & Watches > Watches, Parts & Accessories",
    "Watches, Parts & Accessories",
  ],
  ["Art > Art NFTs", "Art NFTs"],
  ["Select Collectibles categories", "Select Collectibles categories"],
  [
    "Select Business & Industrial categories",
    "Select Business & Industrial categories",
  ],
  ["Musical Instruments & Gear > Guitars & Basses", "Guitars & Basses"],
  [
    "Select Clothing, Shoes & Accessories categories (Sneaker Fees)",
    "Sneakers (Clothing, Shoes & Accessories)",
  ],
];

function ebayFee(sale: number, category: string): number {
  switch (category) {
    case "Books & Magazines":
    case "Movies & TV":
    case "Music":
      return sale <= 7500
        ? 0.1495 * sale
        : 0.1495 * 7500 + 0.0235 * (sale - 7500);
    case "Coins & Paper Money > Bullion":
      return sale <= 7500 ? 0.1325 * sale : 0.07 * sale;
    case "Clothing, Shoes & Accessories > Women > Women's Bags & Handbags":
      return sale <= 2000 ? 0.15 * sale : 0.09 * sale;
    case "Jewelry & Watches":
      return sale <= 5000 ? 0.15 * sale : 0.09 * sale;
    case "Jewelry & Watches > Watches, Parts & Accessories":
      return sale <= 1000
        ? 0.15 * sale
        : sale <= 7500
          ? 0.065 * sale
          : 0.03 * sale;
    case "Art > Art NFTs":
    case "Select Collectibles categories":
      return 0.05 * sale;
    case "Select Business & Industrial categories":
      return sale <= 15000 ? 0.03 * sale : 0.005 * sale;
    case "Musical Instruments & Gear > Guitars & Basses":
      return sale <= 7500 ? 0.0635 * sale : 0.0235 * sale;
    case "Select Clothing, Shoes & Accessories categories (Sneaker Fees)":
      return sale >= 150 ? 0.08 * sale : 0.1325 * sale;
    default:
      return sale <= 7500 ? 0.1325 * sale : 0.0235 * sale;
  }
}

export interface FeeOptions {
  sale: number;
  shipping: number;
  stockXLevel: string;
  goatLocation: string;
  goatSellerRating: string;
  ebayCategory: string;
}

/** Total platform fee in dollars for a sale. */
export function calculateFee(platform: PlatformId, o: FeeOptions): number {
  switch (platform) {
    case "stockx":
      return (
        (STOCKX_LEVEL_FEES[o.stockXLevel] + STOCKX_PROCESSING_FEE) * o.sale
      );
    case "mercari":
      return 0.1 * (o.sale + o.shipping);
    case "ebay":
      return ebayFee(o.sale, o.ebayCategory);
    case "goat": {
      const commission =
        GOAT_COMMISSION_BY_RATING[o.goatSellerRating] ??
        GOAT_DEFAULT_COMMISSION;
      return (
        (commission + GOAT_SELLER_FEE) * o.sale +
        (GOAT_LOCATION_FEES[o.goatLocation] ?? 0)
      );
    }
    case "grailed":
      return 0.09 * o.sale;
  }
}
