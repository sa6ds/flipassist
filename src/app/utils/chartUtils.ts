import { profitOf } from "./profit";
import type { ChartData } from "chart.js";
import type { Product } from "@/app/types";
import { parseDate } from "./dateUtils";

/** Cumulative sales and profit per month, for the dashboard line chart. */
export function generateChartData(products: Product[]): ChartData<"line"> {
  const months = new Map<
    string,
    { date: Date; sales: number; profit: number }
  >();

  for (const product of products) {
    const { saleDate, salePrice } = product;
    const date = parseDate(saleDate);
    if (!date || salePrice == null) continue;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const month = months.get(key) ?? { date, sales: 0, profit: 0 };
    month.sales += salePrice;
    month.profit += profitOf(product) ?? 0;
    months.set(key, month);
  }

  const sorted = Array.from(months.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  let totalSales = 0;
  let totalProfit = 0;
  const salesData: number[] = [];
  const profitData: number[] = [];
  for (const [, { sales, profit }] of sorted) {
    salesData.push((totalSales += sales));
    profitData.push((totalProfit += profit));
  }

  return {
    labels: sorted.map(([, { date }]) =>
      date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    ),
    datasets: [
      {
        label: "Sales",
        data: salesData,
        borderColor: "#a855f7",
        backgroundColor: "#a855f7",
        borderWidth: 2,
        tension: 0.3,
      },
      {
        label: "Profit",
        data: profitData,
        borderColor: "#e4e4e7",
        backgroundColor: "#e4e4e7",
        tension: 0.3,
      },
    ],
  };
}
