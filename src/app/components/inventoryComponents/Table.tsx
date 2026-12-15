import {
  ArrowDown,
  ArrowUp,
  CircleDollarSign,
  Copy,
  Pencil,
  Trash2,
} from "lucide-react";
import React from "react";
import CategoryIcon from "@/app/components/CategoryIcon";
import StatusPill from "@/app/components/StatusPill";
import type { Product } from "@/app/types";
import { formatCurrency } from "@/app/utils/format";
import { feesOf, profitOf } from "@/app/utils/profit";
import type { Sort, SortKey } from "@/app/utils/sort";
import { isSold } from "@/app/utils/stats";
import DaysHeld from "./DaysHeld";

export const stockXSearchUrl = (name: string) =>
  `https://stockx.com/search?s=${encodeURIComponent(name)}`;

interface TableProps {
  filteredProducts: Product[];
  handleStartEditing: (product: Product) => void;
  handleSell: (product: Product) => void;
  handleDuplicate: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  handleSelectProduct: (productId: string) => void;
  selectedProducts: string[];
  isEditMode: boolean;
  selectAll: boolean;
  handleSelectAll: () => void;
  sort: Sort | null;
  onSort: (key: SortKey) => void;
}

const th =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-fg-muted";
const thMoney = `${th} text-right`;
const td = "px-4 py-3 text-sm text-fg";
const tdMoney = `${td} text-right tabular-nums`;
// Keeps the row buttons on screen while the wide table scrolls sideways.
const stickyRight = "sticky right-0 border-l border-line/[0.06] bg-surface";
const checkbox = "h-4 w-4 cursor-pointer accent-purple-500";

function SortableHeader({
  label,
  sortKey,
  sort,
  onSort,
  alignRight = false,
}: {
  label: string;
  sortKey: SortKey;
  sort: Sort | null;
  onSort: (key: SortKey) => void;
  alignRight?: boolean;
}) {
  const active = sort?.key === sortKey;
  const Arrow = sort?.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th
      className={alignRight ? thMoney : th}
      aria-sort={
        !active
          ? undefined
          : sort.direction === "asc"
            ? "ascending"
            : "descending"
      }
    >
      <button
        onClick={() => onSort(sortKey)}
        className={`group inline-flex items-center gap-1 rounded uppercase tracking-wide transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/60 ${
          alignRight ? "flex-row-reverse" : ""
        } ${active ? "text-purple-300" : ""}`}
      >
        {label}
        <Arrow
          size={12}
          aria-hidden="true"
          className={
            active ? "" : "opacity-0 transition-opacity group-hover:opacity-60"
          }
        />
      </button>
    </th>
  );
}

const Table: React.FC<TableProps> = ({
  filteredProducts,
  handleStartEditing,
  handleSell,
  handleDuplicate,
  deleteProduct,
  handleSelectProduct,
  selectedProducts,
  isEditMode,
  selectAll,
  handleSelectAll,
  sort,
  onSort,
}) => {
  return (
    <div className="card mb-24 mt-6 hidden overflow-x-auto xl:block">
      <table className="w-full whitespace-nowrap">
        <thead className="border-b border-line/[0.08] bg-white/[0.03]">
          <tr>
            {isEditMode && (
              <th className={`${th} w-10`}>
                <input
                  type="checkbox"
                  aria-label="Select all"
                  className={checkbox}
                  checked={selectAll}
                  onChange={handleSelectAll}
                />
              </th>
            )}
            <SortableHeader
              label="Name"
              sortKey="name"
              sort={sort}
              onSort={onSort}
            />
            <th className={th}>Size</th>
            <th className={th}>SKU</th>
            <SortableHeader
              label="Status"
              sortKey="status"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Held"
              sortKey="held"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Purchase"
              sortKey="purchase"
              sort={sort}
              onSort={onSort}
              alignRight
            />
            <SortableHeader
              label="Sale"
              sortKey="sale"
              sort={sort}
              onSort={onSort}
              alignRight
            />
            <th className={thMoney}>Fees</th>
            <SortableHeader
              label="Profit"
              sortKey="profit"
              sort={sort}
              onSort={onSort}
              alignRight
            />
            <SortableHeader
              label="Platform"
              sortKey="platform"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Category"
              sortKey="category"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Purchased"
              sortKey="purchased"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Sold"
              sortKey="sold"
              sort={sort}
              onSort={onSort}
            />
            <SortableHeader
              label="Added"
              sortKey="added"
              sort={sort}
              onSort={onSort}
            />
            <th className={th}>Notes</th>
            <th className={`${th} ${stickyRight}`}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/[0.06]">
          {filteredProducts.map((product) => {
            const profit = profitOf(product);
            const selected = selectedProducts.includes(product.id);
            return (
              <tr
                key={product.id}
                className={`transition-colors hover:bg-white/[0.03] ${
                  selected ? "bg-purple-500/10" : ""
                }`}
              >
                {isEditMode && (
                  <td className={td}>
                    <input
                      type="checkbox"
                      aria-label={`Select ${product.name}`}
                      className={checkbox}
                      checked={selected}
                      onChange={() => handleSelectProduct(product.id)}
                    />
                  </td>
                )}
                <td className={`${td} max-w-[340px] font-semibold`}>
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={product.category} size="sm" />
                    {isEditMode ? (
                      <button
                        className="truncate text-left text-fg hover:text-purple-300"
                        onClick={() => handleStartEditing(product)}
                      >
                        {product.name}
                      </button>
                    ) : (
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={stockXSearchUrl(product.name)}
                        className="truncate text-fg hover:text-purple-300"
                      >
                        {product.name}
                      </a>
                    )}
                  </div>
                </td>
                <td className={td}>{product.size}</td>
                <td className={`${td} font-mono text-xs`}>{product.sku}</td>
                <td className={td}>
                  <StatusPill status={product.status} />
                </td>
                <td className={`${td} tabular-nums`}>
                  <DaysHeld product={product} />
                </td>
                <td className={tdMoney}>
                  {formatCurrency(product.purchasePrice)}
                </td>
                <td className={tdMoney}>
                  {product.salePrice != null
                    ? formatCurrency(product.salePrice)
                    : "—"}
                </td>
                <td className={`${tdMoney} text-fg-muted`}>
                  {product.salePrice == null
                    ? "—"
                    : (() => {
                        const fees = feesOf(product);
                        const total = fees.amount + (product.shippingCost ?? 0);
                        return (
                          <span
                            title={
                              fees.estimated
                                ? "Estimated from the platform's standard fees. Edit the item to enter exact fees."
                                : "Platform fees plus shipping"
                            }
                          >
                            {fees.estimated && total > 0 ? "~" : ""}
                            {formatCurrency(total)}
                          </span>
                        );
                      })()}
                </td>
                <td
                  className={`px-4 py-3 text-right text-sm font-semibold tabular-nums ${
                    profit == null
                      ? "text-fg-subtle"
                      : profit < 0
                        ? "text-red-400"
                        : "text-emerald-400"
                  }`}
                >
                  {profit != null ? formatCurrency(profit) : "—"}
                </td>
                <td className={td}>{product.platform}</td>
                <td className={td}>{product.category}</td>
                <td className={td}>{product.purchaseDate}</td>
                <td className={td}>{product.saleDate}</td>
                <td className={td}>{product.dateAdded}</td>
                <td className={`${td} max-w-[240px] truncate text-fg-muted`}>
                  {product.notes}
                </td>
                <td className={`px-3 py-3 ${stickyRight}`}>
                  <div className="flex justify-end gap-1">
                    {!isSold(product) && (
                      <button
                        className="btn-ghost btn-sm hover:bg-emerald-500/10 hover:text-emerald-300"
                        onClick={() => handleSell(product)}
                        aria-label={`Mark ${product.name} as sold`}
                        title="Mark as sold"
                      >
                        <CircleDollarSign size={14} />
                      </button>
                    )}
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => handleDuplicate(product)}
                      aria-label={`Duplicate ${product.name}`}
                      title="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => handleStartEditing(product)}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn-ghost btn-sm hover:bg-red-500/10"
                      onClick={() => deleteProduct(product.id)}
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
