import Image from "next/image";
import React from "react";
import trashIcon from "@/app/assets/icons/inventory/trash.svg";
import editIcon from "@/app/assets/icons/inventory/edit.svg";
import StatusPill from "@/app/components/StatusPill";
import type { Product } from "@/app/types";
import { formatCurrency } from "@/app/utils/format";
import { profitOf, stockXSearchUrl } from "./Table";

interface Props {
  filteredProducts: Product[];
  deleteProduct: (productId: string) => void;
  handleStartEditing: (product: Product) => void;
  handleSelectProduct: (productId: string) => void;
  selectedProducts: string[];
  isEditMode: boolean;
}

function Detail({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-slate-700">{value}</dd>
    </div>
  );
}

const MobileTable: React.FC<Props> = ({
  filteredProducts,
  deleteProduct,
  handleStartEditing,
  handleSelectProduct,
  selectedProducts,
  isEditMode,
}) => {
  return (
    <div className="mb-16 mt-6 grid gap-4 sm:grid-cols-2 xl:hidden">
      {filteredProducts.map((product) => {
        const profit = profitOf(product);
        const selected = selectedProducts.includes(product.id);
        return (
          <div
            key={product.id}
            className={`card p-5 ${selected ? "border-purple-300 ring-2 ring-purple-100" : ""}`}
          >
            <div className="flex items-start gap-3">
              {isEditMode && (
                <input
                  type="checkbox"
                  aria-label={`Select ${product.name}`}
                  className="mt-1 h-5 w-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  checked={selected}
                  onChange={() => handleSelectProduct(product.id)}
                />
              )}
              <div className="min-w-0 flex-1">
                {isEditMode ? (
                  <button
                    className="block max-w-full truncate text-left font-bold text-slate-900"
                    onClick={() => handleStartEditing(product)}
                  >
                    {product.name}
                  </button>
                ) : (
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={stockXSearchUrl(product.name)}
                    className="block truncate font-bold text-slate-900 hover:text-purple-700"
                  >
                    {product.name}
                  </a>
                )}
                <div className="mt-1.5">
                  <StatusPill status={product.status} />
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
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
                  className="btn-ghost btn-sm hover:bg-red-50"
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
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              <Detail label="Size" value={product.size} />
              <Detail label="SKU" value={product.sku} />
              <Detail label="Platform" value={product.platform} />
              <Detail label="Category" value={product.category} />
              <Detail label="Purchased" value={product.purchaseDate} />
              <Detail label="Sold" value={product.saleDate} />
            </dl>

            {product.notes && (
              <p className="mt-4 whitespace-break-spaces rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
                {product.notes}
              </p>
            )}

            <div className="mt-4 flex items-end justify-between border-t border-gray-100 pt-4 text-sm tabular-nums">
              <div>
                <p className="text-xs text-gray-400">Cost</p>
                <p className="font-semibold text-slate-900">
                  {formatCurrency(product.purchasePrice)}
                </p>
              </div>
              {product.salePrice != null && (
                <div className="text-center">
                  <p className="text-xs text-gray-400">Sold for</p>
                  <p className="font-semibold text-slate-900">
                    {formatCurrency(product.salePrice)}
                  </p>
                </div>
              )}
              {profit != null && (
                <div className="text-right">
                  <p className="text-xs text-gray-400">Profit</p>
                  <p
                    className={`font-bold ${profit < 0 ? "text-red-600" : "text-green-600"}`}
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
