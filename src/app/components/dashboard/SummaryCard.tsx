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
  default: "text-fg",
  positive: "text-emerald-400",
  negative: "text-red-400",
};

export const SummaryCard = ({
  icon: Icon,
  title,
  value,
  tooltip,
  tone = "default",
}: SummaryCardProps) => (
  <div className="card card-hover p-5">
    <div className="flex items-center justify-between">
      <Tooltip title={tooltip}>
        <h2 className="cursor-help text-[13px] font-semibold text-fg-muted underline decoration-line/20 decoration-dotted underline-offset-4">
          {title}
        </h2>
      </Tooltip>
      <div className="rounded-md border border-line/[0.08] bg-white/[0.03] p-1.5 text-fg-subtle">
        <Icon size={14} />
      </div>
    </div>
    <p
      className={`mt-4 text-[28px] font-bold leading-none tabular-nums tracking-tight ${VALUE_TONE[tone]}`}
    >
      {value}
    </p>
  </div>
);
