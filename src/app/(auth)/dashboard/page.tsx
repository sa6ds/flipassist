"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Chart from "chart.js/auto";
import { SummaryCard } from "@/app/components/dashboard/SummaryCard";
import { RecentActivity } from "@/app/components/dashboard/RecentActivity";
import {
  ArchiveIcon,
  DollarIcon,
  PackageIcon,
  TagIcon,
} from "@/app/components/icons";
import Header from "@/app/components/Header";
import WelcomeProModal from "@/app/components/WelcomeProModal";
import { generateChartData } from "@/app/utils/chartUtils";
import { dateValue } from "@/app/utils/dateUtils";
import { formatCurrency } from "@/app/utils/format";
import { profitOf } from "@/app/utils/profit";
import { useUserData } from "@/app/hooks/useUserData";
import type { Product } from "@/app/types";

const EMPTY: Product[] = [];

export default function Dashboard() {
  const { userData } = useUserData();
  const products = userData?.products ?? EMPTY;
  const searchParams = useSearchParams();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  const totals = useMemo(() => {
    let inventoryValue = 0;
    let sales = 0;
    let profit = 0;
    for (const p of products) {
      if (p.salePrice == null) {
        inventoryValue += p.purchasePrice;
      } else {
        sales += p.salePrice;
        profit += profitOf(p) ?? 0;
      }
    }
    return { count: products.length, inventoryValue, sales, profit };
  }, [products]);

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

  const chartRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = new Chart(chartRef.current, {
      type: "line",
      data: generateChartData(products),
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
    });
    return () => chart.destroy();
  }, [products]);

  return (
    <>
      <Header
        pageTitle="Dashboard"
        description="Your reselling business at a glance."
      />
      <div className="mx-5 sm:mx-8 my-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={ArchiveIcon}
            title="Total Inventory"
            value={totals.count}
            tooltip="The overall number of items in your inventory."
          />
          <SummaryCard
            icon={PackageIcon}
            title="Inventory Value"
            value={formatCurrency(totals.inventoryValue)}
            tooltip="The total purchase cost of unsold items in your inventory."
          />
          <SummaryCard
            icon={TagIcon}
            title="Total Sales"
            value={formatCurrency(totals.sales)}
            tooltip="Cumulative revenue from all sales, including product cost."
          />
          <SummaryCard
            icon={DollarIcon}
            title="Total Profit"
            value={formatCurrency(totals.profit)}
            tone={
              totals.profit < 0
                ? "negative"
                : totals.profit > 0
                  ? "positive"
                  : "default"
            }
            tooltip="Sales minus what you paid, platform fees and shipping. Fees are estimated for items where you didn't enter them."
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="card p-5 xl:col-span-2">
            <h2 className="font-semibold text-fg">Sales &amp; Profit</h2>
            <p className="text-sm text-fg-muted">
              Cumulative, by month of sale
            </p>
            <div className="relative mt-4 h-80 md:h-[420px]">
              <canvas
                aria-label="Sales and profit chart"
                role="img"
                ref={chartRef}
              />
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
