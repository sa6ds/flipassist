import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** Props every tool gets from the tools page, which tracks the open tool. */
export interface ToolProps {
  expanded: boolean;
  onToggle: () => void;
}

interface ToolCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export default function ToolCard({
  title,
  description,
  icon,
  expanded,
  onToggle,
  children,
}: ToolCardProps) {
  return (
    <div className="card overflow-hidden">
      <button
        className="flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors hover:bg-white/[0.03]"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <div className="flex items-center">
          <div className="mr-4 rounded-lg bg-purple-500/10 p-2.5">
            <div className="text-purple-400">{icon}</div>
          </div>
          <div>
            <h2 className="font-semibold text-fg">{title}</h2>
            <p className="text-sm text-wrap text-fg-muted">{description}</p>
          </div>
        </div>
        <div className="flex-shrink-0 text-fg-subtle">
          <ChevronDown
            size={16}
            className={`text-fg-subtle transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </div>
      </button>
      {expanded && (
        <div className="border-t border-line/[0.06]">
          <div className="p-4">{children}</div>
        </div>
      )}
    </div>
  );
}
