import { useCallback, useEffect } from "react";
import { doc, runTransaction } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/firebase";
import type { Product, ProductStatus, UserDoc } from "@/app/types";
import { DOWNGRADE_GRACE_DAYS, FREE_ITEM_LIMIT } from "@/app/constants";
import { dateValue, formatDate } from "@/app/utils/dateUtils";
import { isSold } from "@/app/utils/stats";
import { useUserData } from "./useUserData";

export class ItemLimitError extends Error {
  constructor() {
    super(`Free plan limit of ${FREE_ITEM_LIMIT} items reached`);
  }
}

const EMPTY: Product[] = [];
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Live inventory for the signed-in user plus helpers to change it.
 * Every write runs in a transaction against the latest server copy, so two
 * tabs editing at once can't overwrite each other's changes.
 */
export function useInventory() {
  const { user, userData, isPro, loading } = useUserData();
  const products = userData?.products ?? EMPTY;
  const uid = user?.uid;

  const updateProducts = useCallback(
    async (update: (current: Product[], data: UserDoc) => Product[]) => {
      if (!uid) throw new Error("Not signed in");
      const userRef = doc(db, "users", uid);
      await runTransaction(db, async (tx) => {
        const data = ((await tx.get(userRef)).data() ?? {}) as UserDoc;
        tx.update(userRef, { products: update(data.products ?? [], data) });
      });
    },
    [uid],
  );

  const addProduct = (product: Product) =>
    updateProducts((current, data) => {
      if (!data.isPro && current.length >= FREE_ITEM_LIMIT) {
        throw new ItemLimitError();
      }
      return [...current, product];
    });

  /** Adds a copy right after the original. Copies of sold items start unsold. */
  const duplicateProduct = (id: string) =>
    updateProducts((current, data) => {
      const index = current.findIndex((p) => p.id === id);
      if (index === -1) throw new Error("Product no longer exists");
      if (!data.isPro && current.length >= FREE_ITEM_LIMIT) {
        throw new ItemLimitError();
      }
      const original = current[index];
      const copy: Product = {
        ...original,
        id: uuidv4(),
        dateAdded: formatDate(new Date()),
        ...(isSold(original) && {
          status: "Unlisted",
          platform: null,
          salePrice: null,
          saleDate: null,
          fees: null,
          shippingCost: null,
        }),
      };
      return [
        ...current.slice(0, index + 1),
        copy,
        ...current.slice(index + 1),
      ];
    });

  const updateProduct = (product: Product) =>
    updateProducts((current) =>
      current.map((p) => (p.id === product.id ? product : p)),
    );

  /** Sold items keep their status: undoing a sale means clearing its price. */
  const setStatus = (ids: string[], status: Exclude<ProductStatus, "Sold">) =>
    updateProducts((current) =>
      current.map((p) =>
        ids.includes(p.id) && p.salePrice == null ? { ...p, status } : p,
      ),
    );

  const deleteProducts = (ids: string[]) =>
    updateProducts((current) => current.filter((p) => !ids.includes(p.id)));

  const importProducts = (imported: Product[]) =>
    updateProducts((current, data) => {
      if (!data.isPro) throw new ItemLimitError();
      return [...current, ...imported];
    });

  const isOverLimit = !isPro && products.length > FREE_ITEM_LIMIT;
  const graceEnds = userData?.downgradeDate
    ? new Date(userData.downgradeDate).getTime() + DOWNGRADE_GRACE_DAYS * DAY_MS
    : null;

  // Once a downgraded user's grace period is over, keep only their oldest items.
  useEffect(() => {
    if (!isOverLimit || graceEnds === null || Date.now() < graceEnds) return;
    updateProducts((current) =>
      [...current]
        .sort((a, b) => dateValue(a.dateAdded) - dateValue(b.dateAdded))
        .slice(0, FREE_ITEM_LIMIT),
    ).catch((error) => console.error("Error trimming inventory:", error));
  }, [isOverLimit, graceEnds, updateProducts]);

  return {
    products,
    isPro,
    loading,
    isOverLimit,
    addProduct,
    duplicateProduct,
    updateProduct,
    setStatus,
    deleteProducts,
    importProducts,
  };
}
