import Image from "next/image";
import React from "react";
import trashIcon from "@/app/assets/icons/inventory/trash.svg";
import editIcon from "@/app/assets/icons/inventory/edit.svg";
import type { Product } from "@/app/types";
import { formatCurrency } from "@/app/utils/format";
import { stockXSearchUrl } from "./Table";

interface Props {
  filteredProducts: Product[];
  deleteProduct: (productId: string) => void;
  handleStartEditing: (product: Product) => void;
  handleSelectProduct: (productId: string) => void;
  selectedProducts: string[];
  isEditMode: boolean;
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
    <div className="justify-center sm:flex sm:flex-wrap sm:gap-5 xl:hidden">
      {filteredProducts.map((product) => {
        return (
          <div key={product.id}>
            <div className="mt-8 h-fit bg-white rounded-md px-5 py-5 shadow-md sm:w-[450px]">
              <div className="flex gap-2 ">
                {isEditMode && (
                  <input
                    type="checkbox"
                    className="w-5 h-5 my-auto"
                    checked={selectedProducts.includes(product.id)}
                    onChange={() => handleSelectProduct(product.id)}
                  />
                )}
                <p
                  className={`max-w-[300px] truncate text-lg font-extrabold ${
                    isEditMode
                      ? "text-gray-700 font-semibold cursor-pointer"
                      : "text-blue-500"
                  }`}
                  onClick={() => isEditMode && handleStartEditing(product)}
                >
                  {isEditMode ? (
                    <span>{product.name}</span>
                  ) : (
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={stockXSearchUrl(product.name)}
                    >
                      {product.name}
                    </a>
                  )}
                </p>
                <div className="mt-1.5 ml-auto flex gap-3">
                  <div>
                    <button
                      onClick={() => handleStartEditing(product)}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Image
                        src={editIcon as string}
                        alt="Edit Icon"
                        className="not-highlightable w-5 text-red-700"
                      />
                    </button>
                  </div>
                  <div>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      aria-label={`Delete ${product.name}`}
                    >
                      <Image
                        src={trashIcon as string}
                        alt="Trash Icon"
                        className="not-highlightable w-5 text-red-700"
                      />
                    </button>
                  </div>
                </div>
              </div>
              <div className="xsm:flex">
                <div>
                  {product.size && (
                    <>
                      <p className="mt-4 font-bold">Size:</p> {product.size}
                    </>
                  )}
                  {product.platform && (
                    <>
                      <p className="mt-4 font-bold">Platform:</p>
                      {product.platform}
                    </>
                  )}
                  <p className="mt-4 font-bold">Purchase Date: </p>
                  {product.purchaseDate}
                  <p className="mt-4 font-bold">Purchase Price: </p>
                  {formatCurrency(product.purchasePrice)}
                </div>
                <div className="ml-auto">
                  {product.sku && (
                    <>
                      <p className="mt-4 font-bold">SKU:</p>
                      {product.sku}
                    </>
                  )}
                  {product.saleDate && (
                    <>
                      <p className="mt-4 font-bold">Sale Date:</p>
                      {product.saleDate}
                    </>
                  )}
                  {product.salePrice != null && (
                    <>
                      <p className="mt-4 font-bold">Sale Price:</p>
                      {formatCurrency(product.salePrice)}
                    </>
                  )}
                </div>
              </div>
              {product.notes && (
                <div className="mt-8">
                  <p className="font-bold">Notes:</p>
                  <p className="whitespace-break-spaces">{product.notes}</p>
                </div>
              )}

              <div className="mt-5 flex">
                <div
                  className={`flex shadow-md items-center rounded-2xl ${
                    product.status === "Listed"
                      ? "bg-yellow-200"
                      : product.status === "Unlisted"
                        ? "bg-gray-200"
                        : "bg-green-200"
                  } px-8 py-1`}
                >
                  <p>{product.status}</p>
                </div>
                {product.salePrice != null ? (
                  <div className="ml-auto flex items-center rounded-md shadow-md px-4 py-2">
                    <p>
                      Profit:{" "}
                      <span
                        className={
                          product.salePrice - product.purchasePrice > 0
                            ? "text-green-500"
                            : "text-red-500"
                        }
                      >
                        {formatCurrency(
                          product.salePrice - product.purchasePrice,
                        )}
                      </span>
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MobileTable;
