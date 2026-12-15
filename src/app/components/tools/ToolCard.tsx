import type { ReactNode } from "react";
import ChevronDownIcon from "@/app/assets/icons/tools/ChevronDownIcon";
import ChevronUpIcon from "@/app/assets/icons/tools/ChevronUpIcon";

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
        className="flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors hover:bg-gray-50"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <div className="flex items-center">
          <div className="mr-4 rounded-lg bg-purple-50 p-2.5">
            <div className="text-purple-500">{icon}</div>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <p className="text-sm text-wrap text-gray-500">{description}</p>
          </div>
        </div>
        <div className="flex-shrink-0 text-gray-400">
          {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </div>
      </button>
      {expanded && (
        <div className="border-t border-gray-100">
          <div className="p-4">{children}</div>
        </div>
      )}
    </div>
  );
}
