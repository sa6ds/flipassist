import type { Product } from "@/app/types";
import { parseDate } from "./dateUtils";
import { profitOf } from "./profit";
import { daysHeld } from "./stats";

type SortValue = string | number | null | undefined;

const time = (date?: string | null) => parseDate(date)?.getTime() ?? null;

const SORT_VALUES = {
  name: (p) => p.name,
  status: (p) => p.status,
  held: (p) => daysHeld(p),
  purchase: (p) => p.purchasePrice,
  sale: (p) => p.salePrice,
  profit: (p) => profitOf(p),
  platform: (p) => p.platform,
  category: (p) => p.category,
  purchased: (p) => time(p.purchaseDate),
  sold: (p) => time(p.saleDate),
  added: (p) => time(p.dateAdded),
} satisfies Record<string, (product: Product) => SortValue>;

export type SortKey = keyof typeof SORT_VALUES;
export type Sort = { key: SortKey; direction: "asc" | "desc" };

/** Choices for the sort menu on small screens, where there are no columns. */
export const SORT_OPTIONS: { label: string; sort: Sort }[] = [
  { label: "Newest added", sort: { key: "added", direction: "desc" } },
  { label: "Longest held", sort: { key: "held", direction: "desc" } },
  { label: "Highest profit", sort: { key: "profit", direction: "desc" } },
  { label: "Lowest profit", sort: { key: "profit", direction: "asc" } },
  { label: "Highest cost", sort: { key: "purchase", direction: "desc" } },
  { label: "Lowest cost", sort: { key: "purchase", direction: "asc" } },
  { label: "Recently sold", sort: { key: "sold", direction: "desc" } },
  { label: "Name A to Z", sort: { key: "name", direction: "asc" } },
];

const TEXT_KEYS: SortKey[] = ["name", "status", "platform", "category"];

/** Clicking a column: its natural order, then reversed, then back to default. */
export function nextSort(current: Sort | null, key: SortKey): Sort | null {
  const first = TEXT_KEYS.includes(key) ? "asc" : "desc";
  if (current?.key !== key) return { key, direction: first };
  if (current.direction !== first) return null;
  return { key, direction: first === "asc" ? "desc" : "asc" };
}

/** Sorted copy of `products`. Items with no value for the column go last. */
export function sortProducts(products: Product[], sort: Sort | null) {
  if (!sort) return products;
  const valueOf: (product: Product) => SortValue = SORT_VALUES[sort.key];
  const sign = sort.direction === "asc" ? 1 : -1;
  const isBlank = (value: SortValue) => value == null || value === "";

  return products
    .map((product) => ({ product, value: valueOf(product) }))
    .sort((a, b) => {
      if (isBlank(a.value) || isBlank(b.value))
        return Number(isBlank(a.value)) - Number(isBlank(b.value));
      return typeof a.value === "string" && typeof b.value === "string"
        ? sign * a.value.localeCompare(b.value, undefined, { numeric: true })
        : sign * (Number(a.value) - Number(b.value));
    })
    .map(({ product }) => product);
}
