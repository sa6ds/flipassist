import React from "react";
import Image from "next/image";
import trashIcon from "@/app/assets/icons/inventory/trash.svg";
import editIcon from "@/app/assets/icons/inventory/edit.svg";
import StatusPill from "@/app/components/StatusPill";
import type { Product } from "@/app/types";
import { formatCurrency } from "@/app/utils/format";

export const stockXSearchUrl = (name: string) =>
  `https://stockx.com/search?s=${encodeURIComponent(name)}`;

export function profitOf(product: Product): number | null {
  return product.salePrice != null
    ? product.salePrice - product.purchasePrice
    : null;
}

interface TableProps {
  filteredProducts: Product[];
  handleStartEditing: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  handleSelectProduct: (productId: string) => void;
  selectedProducts: string[];
  isEditMode: boolean;
  selectAll: boolean;
  handleSelectAll: () => void;
}

const th =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-fg-muted";
const thMoney = `${th} text-right`;
const td = "px-4 py-3 text-sm text-fg";
const tdMoney = `${td} text-right tabular-nums`;
const checkbox = "h-4 w-4 cursor-pointer accent-purple-500";

const Table: React.FC<TableProps> = ({
  filteredProducts,
  handleStartEditing,
  deleteProduct,
  handleSelectProduct,
  selectedProducts,
  isEditMode,
  selectAll,
  handleSelectAll,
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
            <th className={th}>Name</th>
            <th className={th}>Size</th>
            <th className={th}>SKU</th>
            <th className={th}>Status</th>
            <th className={thMoney}>Purchase</th>
            <th className={thMoney}>Sale</th>
            <th className={thMoney}>Profit</th>
            <th className={th}>Platform</th>
            <th className={th}>Category</th>
            <th className={th}>Purchased</th>
            <th className={th}>Sold</th>
            <th className={th}>Added</th>
            <th className={th}>Notes</th>
            <th className={`${th} text-right`}>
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
                  selected ? "bg-purple-50/60" : ""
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
                <td className={`${td} max-w-[320px] truncate font-semibold`}>
                  {isEditMode ? (
                    <button
                      className="truncate text-fg hover:text-purple-300"
                      onClick={() => handleStartEditing(product)}
                    >
                      {product.name}
                    </button>
                  ) : (
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={stockXSearchUrl(product.name)}
                      className="text-fg hover:text-purple-300 hover:underline"
                    >
                      {product.name}
                    </a>
                  )}
                </td>
                <td className={td}>{product.size}</td>
                <td className={`${td} font-mono text-xs`}>{product.sku}</td>
                <td className={td}>
                  <StatusPill status={product.status} />
                </td>
                <td className={tdMoney}>
                  {formatCurrency(product.purchasePrice)}
                </td>
                <td className={tdMoney}>
                  {product.salePrice != null
                    ? formatCurrency(product.salePrice)
                    : "—"}
                </td>
                <td
                  className={`${tdMoney} font-semibold ${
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
                <td className={`${td} text-right`}>
                  <div className="flex justify-end gap-1">
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => handleStartEditing(product)}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Image
                        src={editIcon}
                        alt=""
                        className="not-highlightable w-4"
                      />
                    </button>
                    <button
                      className="btn-ghost btn-sm hover:bg-red-500/10"
                      onClick={() => deleteProduct(product.id)}
                      aria-label={`Delete ${product.name}`}
                    >
                      <Image
                        src={trashIcon}
                        alt=""
                        className="not-highlightable w-4"
                      />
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
