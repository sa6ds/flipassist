import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { isSold } from "@/app/utils/stats";
import type { Expense, Product } from "@/app/types";

const DISMISSED_KEY = "flipassist:setup-guide-dismissed";
/** Anyone with this many items already knows their way around. */
const ESTABLISHED_ITEM_COUNT = 5;

/** First-steps checklist for new users. Ticks itself off from their real data. */
export function SetupGuide({
  products,
  expenses,
}: {
  products: Product[];
  expenses: Expense[];
}) {
  // Starts hidden so it never flashes for someone who dismissed it.
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(DISMISSED_KEY) === "true");
    } catch {
      setDismissed(false);
    }
  }, []);

  const steps = [
    {
      title: "Add your first item",
      detail: "What you bought, when, and what you paid.",
      href: "/inventory?add=1",
      done: products.length > 0,
    },
    {
      title: "Mark an item as sold",
      detail: "Platform fees are estimated for you.",
      href: "/inventory",
      done: products.some(isSold),
    },
    {
      title: "Log an expense",
      detail: "Supplies, mileage or subscriptions.",
      href: "/finances",
      done: expenses.length > 0,
    },
  ];
  const doneCount = steps.filter((step) => step.done).length;

  if (
    dismissed ||
    doneCount === steps.length ||
    products.length >= ESTABLISHED_ITEM_COUNT
  )
    return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // Storage is blocked: it will just show again next visit.
    }
  };

  return (
    <section aria-labelledby="setup-guide" className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="setup-guide" className="font-semibold text-fg">
            Get set up
          </h2>
          <p className="text-sm text-fg-muted">
            {doneCount} of {steps.length} done
          </p>
        </div>
        <button
          className="btn-ghost -mr-2 -mt-1 h-9 w-9 p-0"
          onClick={dismiss}
          aria-label="Dismiss setup guide"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <ol className="mt-4 divide-y divide-line/[0.06]">
        {steps.map((step) => (
          <li key={step.title}>
            {step.done ? (
              <div className="flex items-center gap-3 py-3 text-sm text-fg-subtle">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="line-through">{step.title}</span>
                <span className="sr-only">(done)</span>
              </div>
            ) : (
              <Link
                href={step.href}
                className="group flex items-center gap-3 py-3 text-sm"
              >
                <span className="h-5 w-5 shrink-0 rounded-full border border-line/20" />
                <span>
                  <span className="font-semibold text-fg">{step.title}</span>
                  <span className="block text-fg-muted">{step.detail}</span>
                </span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="ml-auto shrink-0 text-fg-subtle transition-colors group-hover:text-purple-300"
                />
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
