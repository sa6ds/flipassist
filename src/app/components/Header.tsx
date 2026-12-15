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
    <div className="mx-8 border-b border-gray-200 pb-5 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {pageTitle}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-gray-500 text-wrap">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
