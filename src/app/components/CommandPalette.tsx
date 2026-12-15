"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import CategoryIcon from "./CategoryIcon";
import { SidebarData } from "./SidebarData";
import type { Product } from "@/app/types";

const MAX_ITEMS = 8;

/** Quick search: jump to a page, add a product, or open any inventory item. */
export default function CommandPalette({
  products,
  onClose,
}: {
  products: Product[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Hand focus back to whatever opened the palette.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => opener?.focus?.();
  }, []);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (text: string) =>
      words.every((word) => text.toLowerCase().includes(word));

    const pages = [
      {
        id: "add",
        title: "Add product",
        detail: "",
        icon: <Plus size={16} aria-hidden="true" />,
        href: "/inventory?add=1",
      },
      ...SidebarData.flatMap((group) => group.items).map(
        ({ title, Icon, path }) => ({
          id: path,
          title,
          detail: "Page",
          icon: <Icon size={16} strokeWidth={1.75} aria-hidden="true" />,
          href: path,
        }),
      ),
    ].filter((page) => matches(page.title));

    // Only list inventory once something is typed.
    const items =
      words.length === 0
        ? []
        : products
            .filter((p) =>
              matches([p.name, p.sku, p.size, p.platform].join(" ")),
            )
            .slice(0, MAX_ITEMS)
            .map((p) => ({
              id: p.id,
              title: p.name,
              detail: [p.size, p.status].filter(Boolean).join(" · "),
              icon: <CategoryIcon category={p.category} size="sm" />,
              href: `/inventory?item=${encodeURIComponent(p.id)}`,
            }));

    return [...pages, ...items];
  }, [query, products]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const open = (index: number) => {
    const result = results[index];
    if (!result) return;
    onClose();
    router.push(result.href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length > 0) {
      event.preventDefault();
      setSelected((i) => (i + step + results.length) % results.length);
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      open(selected);
    } else if (event.key === "Escape") {
      onClose();
    } else if (event.key === "Tab") {
      event.preventDefault(); // the input is the only focusable control
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 p-4 pt-[14vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-[560px] animate-scale-in overflow-hidden rounded-xl border border-line/10 bg-surface-2 shadow-[0_24px_80px_-12px_rgb(0_0_0/0.8)]">
        <div className="flex items-center gap-3 border-b border-line/[0.08] px-4">
          <Search
            size={17}
            className="shrink-0 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-search-results"
            aria-activedescendant={
              results[selected] ? `quick-search-${selected}` : undefined
            }
            aria-label="Search items and pages"
            placeholder="Search items and pages"
            className="h-[52px] w-full bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
          />
        </div>
        <ul
          ref={listRef}
          id="quick-search-results"
          role="listbox"
          aria-label="Results"
          className="max-h-[50vh] overflow-y-auto p-1.5"
        >
          {results.map((result, index) => (
            <li
              key={result.id}
              id={`quick-search-${index}`}
              role="option"
              aria-selected={index === selected}
              onMouseMove={() => setSelected(index)}
              onClick={() => open(index)}
              className={`flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm ${
                index === selected
                  ? "bg-purple-500/[0.14] text-fg"
                  : "text-fg-muted"
              }`}
            >
              <span className="flex w-7 shrink-0 justify-center text-purple-300">
                {result.icon}
              </span>
              <span className="truncate font-semibold">{result.title}</span>
              <span className="ml-auto shrink-0 text-xs text-fg-subtle">
                {result.detail}
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="px-4 pb-6 pt-4 text-center text-sm text-fg-muted">
            Nothing matches “{query}”.
          </p>
        )}
      </div>
    </div>
  );
}
