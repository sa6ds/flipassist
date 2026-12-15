import type { Expense, Product } from "@/app/types";
import { rowsToCSV } from "./csv";
import { parseDate } from "./dateUtils";
import { feesOf, profitOf } from "./profit";

const yearOf = (date?: string | null) => parseDate(date)?.getFullYear();
const round = (n: number) => Math.round(n * 100) / 100;
const total = (values: number[]) => round(values.reduce((a, b) => a + b, 0));

/** Years that have a sale or expense, newest first, always including this one. */
export function reportYears(
  products: Product[],
  expenses: Expense[],
  now = new Date(),
): number[] {
  const years = new Set([now.getFullYear()]);
  for (const p of products) {
    const year = p.salePrice != null ? yearOf(p.saleDate) : undefined;
    if (year) years.add(year);
  }
  for (const e of expenses) {
    const year = yearOf(e.date);
    if (year) years.add(year);
  }
  return Array.from(years).sort((a, b) => b - a);
}

/** Profit and loss for one calendar year. */
export function buildReport(
  products: Product[],
  expenses: Expense[],
  year: number,
) {
  const withPrice = products.filter((p) => p.salePrice != null);
  const sold = withPrice.filter((p) => yearOf(p.saleDate) === year);
  const yearExpenses = expenses.filter((e) => yearOf(e.date) === year);

  const byCategory = new Map<string, number>();
  for (const e of yearExpenses) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
  }

  const revenue = total(sold.map((p) => p.salePrice ?? 0));
  const costOfGoods = total(sold.map((p) => p.purchasePrice));
  const fees = total(sold.map((p) => feesOf(p).amount));
  const shipping = total(sold.map((p) => p.shippingCost ?? 0));
  const expenseTotal = total(yearExpenses.map((e) => e.amount));

  return {
    year,
    sold,
    expenses: yearExpenses,
    expensesByCategory: Array.from(byCategory, ([category, amount]) => ({
      category,
      amount: round(amount),
    })).sort((a, b) => b.amount - a.amount),
    revenue,
    costOfGoods,
    fees,
    shipping,
    expenseTotal,
    netProfit: round(revenue - costOfGoods - fees - shipping - expenseTotal),
    estimatedFeeCount: sold.filter((p) => {
      const { amount, estimated } = feesOf(p);
      return estimated && amount > 0;
    }).length,
    missingFeeCount: sold.filter((p) => {
      const { amount, estimated } = feesOf(p);
      return estimated && amount === 0;
    }).length,
    /** Sold items left out of every year because they have no sale date. */
    undatedCount: withPrice.filter((p) => !yearOf(p.saleDate)).length,
    /** Marked sold without a price, so they can't be counted. */
    unpricedCount: products.filter(
      (p) => p.status === "Sold" && p.salePrice == null,
    ).length,
  };
}
export type Report = ReturnType<typeof buildReport>;

export function reportToCSV(report: Report): string {
  const money = (n: number) => n.toFixed(2);
  return rowsToCSV([
    [`flipassist profit and loss ${report.year}`],
    [],
    ["Summary", "Amount"],
    ["Gross sales", money(report.revenue)],
    ["Cost of items sold", money(report.costOfGoods)],
    ["Platform fees", money(report.fees)],
    ["Shipping", money(report.shipping)],
    ...report.expensesByCategory.map((e) => [
      `Expense: ${e.category}`,
      money(e.amount),
    ]),
    ["Net profit", money(report.netProfit)],
    [],
    [
      "Items sold",
      "SKU",
      "Platform",
      "Purchase date",
      "Sale date",
      "Cost",
      "Sale price",
      "Fees",
      "Fees estimated",
      "Shipping",
      "Profit",
    ],
    ...report.sold.map((p) => {
      const fees = feesOf(p);
      return [
        p.name,
        p.sku ?? "",
        p.platform ?? "",
        p.purchaseDate,
        p.saleDate ?? "",
        money(p.purchasePrice),
        money(p.salePrice ?? 0),
        money(fees.amount),
        fees.estimated ? "Yes" : "No",
        money(p.shippingCost ?? 0),
        money(profitOf(p) ?? 0),
      ];
    }),
    [],
    ["Expenses", "Date", "Note", "Amount"],
    ...report.expenses.map((e) => [
      e.category,
      e.date,
      e.note ?? "",
      money(e.amount),
    ]),
  ]);
}
