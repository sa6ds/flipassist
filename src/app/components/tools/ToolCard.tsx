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
    <div className="bg-white shadow-md rounded-lg">
      <button
        className="w-full text-left cursor-pointer flex items-center justify-between p-4"
        onClick={onToggle}
      >
        <div className="flex items-center">
          <div className="mr-4 p-2 rounded-full bg-purple-50">
            <div className="text-purple-500">{icon}</div>
          </div>
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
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
