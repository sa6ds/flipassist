import type { Expense, Product } from "@/app/types";
import { daysBetween, parseDate } from "./dateUtils";
import { profitOf } from "./profit";

export const RANGES = [
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "ytd", label: "This year" },
  { id: "all", label: "All time" },
] as const;
export type RangeId = (typeof RANGES)[number]["id"];

/** Unsold items held at least this long are highlighted as slow movers. */
export const SLOW_MOVER_DAYS = 60;

export const isSold = (p: Product) =>
  p.salePrice != null || p.status === "Sold";

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Days from purchase to sale, or to today if unsold. Null if unknown. */
export function daysHeld(product: Product, now = new Date()): number | null {
  const start = parseDate(product.purchaseDate) ?? parseDate(product.dateAdded);
  const end = isSold(product) ? parseDate(product.saleDate) : startOfDay(now);
  if (!start || !end) return null;
  const days = daysBetween(start, end);
  return days >= 0 ? days : null;
}

function rangeStart(range: RangeId, now: Date): Date | null {
  if (range === "all") return null;
  if (range === "ytd") return new Date(now.getFullYear(), 0, 1);
  const days = range === "30d" ? 30 : 90;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
}

/** Keeps records dated in the range. Undated ones only count for "all". */
export function inRange<T>(
  records: T[],
  dateOf: (record: T) => string | null | undefined,
  range: RangeId,
  now = new Date(),
): T[] {
  const start = rangeStart(range, now);
  if (!start) return records;
  return records.filter((record) => {
    const date = parseDate(dateOf(record));
    return date !== null && date >= start && date <= now;
  });
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const average = (values: number[]) =>
  values.length ? sum(values) / values.length : null;

/** The group with the highest total profit, ignoring items without one. */
function bestBy(
  sold: Product[],
  keyOf: (p: Product) => string | null | undefined,
): { name: string; profit: number } | null {
  const totals = new Map<string, number>();
  for (const p of sold) {
    const key = keyOf(p);
    if (key) totals.set(key, (totals.get(key) ?? 0) + (profitOf(p) ?? 0));
  }
  const [best] = Array.from(totals).sort((a, b) => b[1] - a[1]);
  return best ? { name: best[0], profit: best[1] } : null;
}

export function computeStats(
  products: Product[],
  expenses: Expense[],
  range: RangeId,
  now = new Date(),
) {
  const unsold = products.filter((p) => !isSold(p));
  const sold = inRange(
    products.filter((p) => p.salePrice != null),
    (p) => p.saleDate,
    range,
    now,
  );
  const cost = sum(sold.map((p) => p.purchasePrice));
  const itemProfit = sum(sold.map((p) => profitOf(p) ?? 0));
  const expenseTotal = sum(
    inRange(expenses, (e) => e.date, range, now).map((e) => e.amount),
  );

  return {
    sold,
    unsoldCount: unsold.length,
    inventoryValue: sum(unsold.map((p) => p.purchasePrice)),
    sales: sum(sold.map((p) => p.salePrice ?? 0)),
    expenses: expenseTotal,
    netProfit: itemProfit - expenseTotal,
    /** Profit on sold items over what they cost, before general expenses. */
    roi: cost > 0 ? itemProfit / cost : null,
    averageProfit: sold.length ? itemProfit / sold.length : null,
    averageDaysToSell: average(
      sold.map((p) => daysHeld(p, now)).filter((d): d is number => d !== null),
    ),
    /** Sold in the range, out of those plus everything still in stock. */
    sellThrough:
      sold.length + unsold.length > 0
        ? sold.length / (sold.length + unsold.length)
        : null,
    bestPlatform: bestBy(sold, (p) => p.platform),
    bestCategory: bestBy(sold, (p) => p.category),
  };
}
