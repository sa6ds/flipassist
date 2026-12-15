export type ProductStatus = "Unlisted" | "Listed" | "Sold";
export type ProductCategory = "Sneaker" | "Clothing" | "Collectible" | null;

export interface Product {
  id: string;
  name: string;
  size?: string;
  sku?: string;
  status?: ProductStatus;
  platform?: string | null;
  category?: ProductCategory;
  purchasePrice: number;
  salePrice?: number | null;
  /** Platform fees paid on the sale. Missing means "estimate from platform". */
  fees?: number | null;
  /** What the seller paid to ship the item. */
  shippingCost?: number | null;
  purchaseDate: string;
  saleDate?: string | null;
  dateAdded: string;
  notes?: string | null;
}

/** Shape of a document in the `users` collection. */
export interface UserDoc {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  createdAt?: string;
  lastLogin?: string;
  products?: Product[];
  // Written only by the server (see firestore.rules).
  isPro?: boolean;
  subscriptionId?: string | null;
  subscriptionStatus?: string;
  stripeCustomerId?: string | null;
  downgradeDate?: string;
}

export interface Monitor {
  name: string;
  twitter: string;
}
