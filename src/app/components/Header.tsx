import type { ReactNode } from "react";

/** Page title bar for signed-in pages, with an optional subtitle and actions. */
export default function Header({
  pageTitle,
  description,
  actions,
}: {
  pageTitle: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mx-5 pb-6 pt-8 sm:mx-8 md:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-gradient text-[28px] font-bold leading-tight tracking-[-0.03em]">
            {pageTitle}
          </h1>
          {description && (
            <p className="mt-1.5 text-sm text-fg-muted text-wrap">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
