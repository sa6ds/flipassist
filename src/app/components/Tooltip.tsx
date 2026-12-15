import type { ReactNode } from "react";

/** Minimal hover tooltip (replaces MUI's Tooltip). */
export default function Tooltip({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="group relative inline-block">
      {children}
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-10 mb-2 w-max max-w-[240px] whitespace-normal rounded-md border border-line/10 bg-surface-2 px-2 py-1 text-xs font-normal text-fg shadow-xl opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      >
        {title}
      </div>
    </div>
  );
}
