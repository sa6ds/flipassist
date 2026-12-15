import type { ChartData } from "chart.js";
import type { Product } from "@/app/types";
import { parseDate } from "./dateUtils";
import { profitOf } from "./profit";

/** Item profit per month as bars, with the running total as a line. */
export function generateChartData(
  sold: Product[],
): ChartData<"bar" | "line", number[], string> {
  const months = new Map<number, number>();
  for (const product of sold) {
    const date = parseDate(product.saleDate);
    if (!date) continue;
    const month = date.getFullYear() * 12 + date.getMonth();
    months.set(month, (months.get(month) ?? 0) + (profitOf(product) ?? 0));
  }

  const labels: string[] = [];
  const monthly: number[] = [];
  const cumulative: number[] = [];
  if (months.size > 0) {
    const keys = Array.from(months.keys());
    let running = 0;
    // Include months without sales so the time axis is even.
    for (let m = Math.min(...keys); m <= Math.max(...keys); m++) {
      const profit = months.get(m) ?? 0;
      running += profit;
      labels.push(
        new Date(Math.floor(m / 12), m % 12, 1).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
      );
      monthly.push(profit);
      cumulative.push(running);
    }
  }

  return {
    labels,
    datasets: [
      {
        type: "line",
        label: "Running total",
        data: cumulative,
        borderColor: "#e4e4e7",
        backgroundColor: "#e4e4e7",
        borderWidth: 2,
        cubicInterpolationMode: "monotone",
      },
      {
        type: "bar",
        label: "Monthly profit",
        data: monthly,
        backgroundColor: "#a855f7",
        borderRadius: 4,
        maxBarThickness: 40,
      },
    ],
  };
}
