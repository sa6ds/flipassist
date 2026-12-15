import type { ComponentType } from "react";
import Tooltip from "@/app/components/Tooltip";

interface SummaryCardProps {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  value: string | number;
  tooltip: string;
}

export const SummaryCard = ({
  icon: Icon,
  title,
  value,
  tooltip,
}: SummaryCardProps) => (
  <div className="mb-5 w-full rounded-md bg-white px-4 py-4 shadow-md">
    <div className="flex pt-1">
      <Icon size={32} className="mt-0.5" />
      <div className="ml-auto">
        <Tooltip title={tooltip}>
          <p className="text-3xl text-slate-900 font-bold">{value}</p>
        </Tooltip>
      </div>
    </div>
    <h2 className="mt-8 text-xl">{title}</h2>
  </div>
);
