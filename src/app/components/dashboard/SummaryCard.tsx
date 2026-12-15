import type { ComponentType } from "react";
import Tooltip from "@/app/components/Tooltip";

interface SummaryCardProps {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  value: string | number;
  tooltip: string;
  tone?: "default" | "positive" | "negative";
}

const VALUE_TONE = {
  default: "text-slate-900",
  positive: "text-green-600",
  negative: "text-red-600",
};

export const SummaryCard = ({
  icon: Icon,
  title,
  value,
  tooltip,
  tone = "default",
}: SummaryCardProps) => (
  <div className="card p-5">
    <div className="flex items-center justify-between">
      <Tooltip title={tooltip}>
        <h2 className="cursor-help text-sm font-semibold text-gray-500 underline decoration-gray-300 decoration-dotted underline-offset-4">
          {title}
        </h2>
      </Tooltip>
      <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
        <Icon size={18} />
      </div>
    </div>
    <p
      className={`mt-3 text-2xl font-bold tabular-nums tracking-tight ${VALUE_TONE[tone]}`}
    >
      {value}
    </p>
  </div>
);
