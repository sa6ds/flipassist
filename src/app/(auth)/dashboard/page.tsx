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
        profit += p.salePrice - p.purchasePrice;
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
        scales: {
          x: { ticks: { maxTicksLimit: 8, maxRotation: 45, minRotation: 45 } },
          y: { beginAtZero: true },
        },
        plugins: {
          legend: {
            labels: { usePointStyle: true, pointStyle: "rectRounded" },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [products]);

  return (
    <>
      <Header pageTitle="Dashboard" />
      <div className="mx-8 my-8">
        <div className="mb-14 mt-10 xl:flex xl:justify-between xl:gap-[5%]">
          <SummaryCard
            icon={ArchiveIcon}
            title="Total Inventory"
            value={totals.count}
            tooltip="The Total Inventory refers to the overall quantity of items in your inventory."
          />
          <SummaryCard
            icon={PackageIcon}
            title="Inventory Value"
            value={formatCurrency(totals.inventoryValue)}
            tooltip="The Inventory Value is the total worth of unsold items in your inventory."
          />
          <SummaryCard
            icon={TagIcon}
            title="Total Sales"
            value={formatCurrency(totals.sales)}
            tooltip="The Total Sales represents the cumulative amount earned from all sales, including the product cost."
          />
          <SummaryCard
            icon={DollarIcon}
            title="Total Profit"
            value={formatCurrency(totals.profit)}
            tooltip="The Total Profit is the amount earned from sales minus the product cost."
          />
        </div>

        <div className="mt-14 xl:flex">
          <div className="mb-16 flex h-96 items-center justify-center rounded-md p-4 shadow-md md:h-[525px] xl:mb-0 xl:w-7/12 bg-white">
            <canvas
              aria-label="Sales and profit chart"
              role="img"
              ref={chartRef}
            />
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
