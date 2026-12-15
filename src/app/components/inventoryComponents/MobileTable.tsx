import { CircleDollarSign, Copy, Pencil, Trash2 } from "lucide-react";
import React from "react";
import CategoryIcon from "@/app/components/CategoryIcon";
import StatusPill from "@/app/components/StatusPill";
import type { Product } from "@/app/types";
import { formatCurrency } from "@/app/utils/format";
import { stockXSearchUrl } from "./Table";
import { profitOf } from "@/app/utils/profit";
import { isSold } from "@/app/utils/stats";
import DaysHeld from "./DaysHeld";

interface Props {
  filteredProducts: Product[];
  deleteProduct: (productId: string) => void;
  handleStartEditing: (product: Product) => void;
  handleSell: (product: Product) => void;
  handleDuplicate: (product: Product) => void;
  handleSelectProduct: (productId: string) => void;
  selectedProducts: string[];
  isEditMode: boolean;
}

function Detail({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-fg">{value}</dd>
    </div>
  );
}

const MobileTable: React.FC<Props> = ({
  filteredProducts,
  deleteProduct,
  handleStartEditing,
  handleSell,
  handleDuplicate,
  handleSelectProduct,
  selectedProducts,
  isEditMode,
}) => {
  return (
    <div className="mb-16 mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:hidden">
      {filteredProducts.map((product) => {
        const profit = profitOf(product);
        const selected = selectedProducts.includes(product.id);
        return (
          <div
            key={product.id}
            className={`card p-5 ${selected ? "border-purple-500/40 ring-2 ring-purple-500/20" : ""}`}
          >
            <div className="flex items-start gap-3">
              {isEditMode && (
                <input
                  type="checkbox"
                  aria-label={`Select ${product.name}`}
                  className="mt-1 h-4 w-4 cursor-pointer accent-purple-500"
                  checked={selected}
                  onChange={() => handleSelectProduct(product.id)}
                />
              )}
              <CategoryIcon category={product.category} />
              <div className="min-w-0 flex-1">
                {isEditMode ? (
                  <button
                    className="line-clamp-2 max-w-full text-left font-bold text-fg"
                    onClick={() => handleStartEditing(product)}
                  >
                    {product.name}
                  </button>
                ) : (
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={stockXSearchUrl(product.name)}
                    className="line-clamp-2 font-bold text-fg hover:text-purple-300"
                  >
                    {product.name}
                  </a>
                )}
                <div className="mt-1.5">
                  <StatusPill status={product.status} />
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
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
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              <Detail label="Size" value={product.size} />
              <Detail label="SKU" value={product.sku} />
              <Detail label="Platform" value={product.platform} />
              <Detail label="Category" value={product.category} />
              <Detail label="Held" value={<DaysHeld product={product} />} />
              <Detail label="Purchased" value={product.purchaseDate} />
              <Detail label="Sold" value={product.saleDate} />
            </dl>

            {product.notes && (
              <p className="mt-4 whitespace-break-spaces rounded-lg bg-white/[0.03] px-3 py-2 text-sm text-fg-muted">
                {product.notes}
              </p>
            )}

            <div className="mt-4 flex items-end justify-between border-t border-line/[0.06] pt-4 text-sm tabular-nums">
              <div>
                <p className="text-xs text-fg-subtle">Cost</p>
                <p className="font-semibold text-fg">
                  {formatCurrency(product.purchasePrice)}
                </p>
              </div>
              {product.salePrice != null && (
                <div className="text-center">
                  <p className="text-xs text-fg-subtle">Sold for</p>
                  <p className="font-semibold text-fg">
                    {formatCurrency(product.salePrice)}
                  </p>
                </div>
              )}
              {profit != null && (
                <div className="text-right">
                  <p className="text-xs text-fg-subtle">Profit</p>
                  <p
                    className={`font-bold ${profit < 0 ? "text-red-400" : "text-emerald-400"}`}
                  >
                    {formatCurrency(profit)}
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MobileTable;
