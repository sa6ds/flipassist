"use client";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Centered dialog with a dimmed backdrop. Closes on Escape or backdrop click.
 * Rendered into <body>: the page's fade-in animation would otherwise make
 * `fixed` center it on the whole page instead of the visible screen.
 */
export default function Modal({
  onClose,
  children,
  className = "",
}: {
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-[fade-in_0.15s_ease-out]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`relative max-h-[90vh] w-full overflow-y-auto animate-scale-in rounded-2xl border border-line/10 bg-surface-2 shadow-[0_24px_80px_-12px_rgb(0_0_0/0.8)] sm:w-[520px] ${className}`}
      >
        <button
          type="button"
          className="btn-ghost absolute right-3 top-3 z-10 h-8 w-8 p-0"
          onClick={onClose}
          aria-label="Close"
        >
          <svg
            className="h-3 w-3"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
            />
          </svg>
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
