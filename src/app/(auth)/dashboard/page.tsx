"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Chart from "chart.js/auto";
import { SummaryCard } from "@/app/components/dashboard/SummaryCard";
import { RecentActivity } from "@/app/components/dashboard/RecentActivity";
import {
  DollarIcon,
  FinancesIcon,
  PackageIcon,
  TagIcon,
} from "@/app/components/icons";
import { SetupGuide } from "@/app/components/dashboard/SetupGuide";
import Header from "@/app/components/Header";
import WelcomeProModal from "@/app/components/WelcomeProModal";
import { generateChartData } from "@/app/utils/chartUtils";
import { dateValue } from "@/app/utils/dateUtils";
import { formatCurrency } from "@/app/utils/format";
import { computeStats, RANGES, type RangeId } from "@/app/utils/stats";
import { useUserData } from "@/app/hooks/useUserData";
import type { Expense, Product } from "@/app/types";

const NO_PRODUCTS: Product[] = [];
const NO_EXPENSES: Expense[] = [];

const percent = (value: number | null) =>
  value === null ? "—" : `${Math.round(value * 100)}%`;

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div title={hint}>
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="mt-1 font-semibold tabular-nums text-fg">{value}</dd>
    </div>
  );
}

export default function Dashboard() {
  const { userData, loading } = useUserData();
  const products = userData?.products ?? NO_PRODUCTS;
  const expenses = userData?.expenses ?? NO_EXPENSES;
  const [range, setRange] = useState<RangeId>("all");
  const searchParams = useSearchParams();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  const stats = useMemo(
    () => computeStats(products, expenses, range),
    [products, expenses, range],
  );

  const recentActivity = useMemo(
    () =>
      [...products].sort(
        (a, b) => dateValue(b.dateAdded) - dateValue(a.dateAdded),
      ),
    [products],
  );

  useEffect(() => {
    if (searchParams.get("payment_success") === "true") {
      setShowWelcomeModal(true);
    }
  }, [searchParams]);

  const chartData = useMemo(() => generateChartData(stats.sold), [stats.sold]);
  const hasChartData = (chartData.labels?.length ?? 0) > 0;
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = new Chart<"bar" | "line", number[], string>(
      chartRef.current,
      {
        type: "bar",
        data: chartData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          elements: { point: { radius: 2, hoverRadius: 5 } },
          scales: {
            x: {
              grid: { display: false },
              ticks: { maxTicksLimit: 8, maxRotation: 0, color: "#6e6e78" },
            },
            y: {
              beginAtZero: true,
              grid: { color: "rgba(255,255,255,0.05)" },
              border: { display: false },
              ticks: {
                color: "#6e6e78",
                callback: (value) => formatCurrency(Number(value)),
              },
            },
          },
          plugins: {
            legend: {
              align: "end",
              labels: {
                usePointStyle: true,
                pointStyle: "rectRounded",
                boxHeight: 8,
                color: "#a5a5af",
                font: { size: 12 },
              },
            },
            tooltip: {
              backgroundColor: "#17171b",
              borderColor: "rgba(255,255,255,0.1)",
              borderWidth: 1,
              titleColor: "#f0f0f3",
              bodyColor: "#a5a5af",
              padding: 10,
              cornerRadius: 8,
              boxPadding: 4,
              usePointStyle: true,
              callbacks: {
                label: (ctx) =>
                  ` ${ctx.dataset.label}: ${formatCurrency(Number(ctx.parsed.y))}`,
              },
            },
          },
        },
      },
    );
    return () => chart.destroy();
  }, [chartData]);

  return (
    <>
      <Header
        pageTitle="Dashboard"
        description="Your reselling business at a glance."
        actions={
          <div
            role="group"
            aria-label="Time range"
            className="flex rounded-lg border border-line/10 bg-white/[0.03] p-1 text-[13px]"
          >
            {RANGES.map(({ id, label }) => (
              <button
                key={id}
                aria-pressed={range === id}
                onClick={() => setRange(id)}
                className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                  range === id
                    ? "bg-white/10 text-fg"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />
      <div className="mx-5 sm:mx-8 my-8 space-y-6">
        {!loading && <SetupGuide products={products} expenses={expenses} />}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={DollarIcon}
            title="Net Profit"
            value={formatCurrency(stats.netProfit)}
            tone={
              stats.netProfit < 0
                ? "negative"
                : stats.netProfit > 0
                  ? "positive"
                  : "default"
            }
            tooltip="Sales minus item cost, platform fees, shipping and the expenses you logged in Finances. Fees are estimated where you didn't enter them."
          />
          <SummaryCard
            icon={TagIcon}
            title="Sales"
            value={formatCurrency(stats.sales)}
            tooltip="Total sale price of items sold in this time range."
          />
          <SummaryCard
            icon={FinancesIcon}
            title="Expenses"
            value={formatCurrency(stats.expenses)}
            tooltip="Business expenses logged in Finances for this time range."
          />
          <SummaryCard
            icon={PackageIcon}
            title="Inventory Value"
            value={formatCurrency(stats.inventoryValue)}
            tooltip={`What you paid for the ${stats.unsoldCount} unsold items you have now. Not affected by the time range.`}
          />
        </div>

        <dl className="card grid grid-cols-2 gap-x-4 gap-y-5 p-5 sm:grid-cols-3 xl:grid-cols-7">
          <Metric label="Items sold" value={stats.sold.length} />
          <Metric
            label="ROI"
            value={percent(stats.roi)}
            hint="Profit on sold items divided by what they cost, before general expenses."
          />
          <Metric
            label="Profit per item"
            value={
              stats.averageProfit === null
                ? "—"
                : formatCurrency(stats.averageProfit)
            }
            hint="Average, before general expenses."
          />
          <Metric
            label="Days to sell"
            value={
              stats.averageDaysToSell === null
                ? "—"
                : Math.round(stats.averageDaysToSell)
            }
            hint="Average time from purchase to sale."
          />
          <Metric
            label="Sell-through"
            value={percent(stats.sellThrough)}
            hint="Items sold in this range, out of those plus everything still in stock."
          />
          <Metric
            label="Best platform"
            value={stats.bestPlatform?.name ?? "—"}
            hint="Highest total profit."
          />
          <Metric
            label="Best category"
            value={stats.bestCategory?.name ?? "—"}
            hint="Highest total profit."
          />
        </dl>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="card p-5 xl:col-span-2">
            <h2 className="font-semibold text-fg">Profit by month</h2>
            <p className="text-sm text-fg-muted">
              From items sold, before general expenses
            </p>
            <div className="relative mt-4 h-80 md:h-[420px]">
              <canvas
                aria-label="Monthly profit chart"
                role="img"
                ref={chartRef}
              />
              {!hasChartData && (
                <p className="absolute inset-0 flex items-center justify-center bg-surface text-sm text-fg-muted">
                  No dated sales in this time range.
                </p>
              )}
            </div>
          </div>
          <RecentActivity products={recentActivity} />
        </div>
      </div>
      <WelcomeProModal
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
      />
    </>
  );
}
