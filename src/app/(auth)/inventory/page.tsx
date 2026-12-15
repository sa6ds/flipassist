"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import Header from "@/app/components/Header";
import Table from "@/app/components/inventoryComponents/Table";
import MobileTable from "@/app/components/inventoryComponents/MobileTable";
import ProductFormModal from "@/app/components/inventoryComponents/ProductFormModal";
import ConfirmDeleteModal from "@/app/components/inventoryComponents/ConfirmDeleteModal";
import DowngradeWarningModal from "@/app/components/inventoryComponents/DowngradeWarningModal";
import DownloadIcon from "@/app/assets/icons/inventory/DownloadIcon";
import UploadIcon from "@/app/assets/icons/inventory/UploadIcon";
import PlusIcon from "@/app/assets/icons/inventory/PlusIcon";
import { ItemLimitError, useInventory } from "@/app/hooks/useInventory";
import { downloadFile, parseProductsCSV, productsToCSV } from "@/app/utils/csv";
import { formatDate } from "@/app/utils/dateUtils";
import {
  PLATFORMS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
} from "@/app/constants";
import type { Product } from "@/app/types";

/** Which product form is open: none, a new product, or editing one. */
type FormState = null | { mode: "add" } | { mode: "edit"; product: Product };

const buttonClass =
  "border bg-white hover:cursor-pointer hover:bg-purple-50 hover:text-purple-500 border-gray-200 rounded-md px-3 py-1.5 text-center transition-all flex items-center justify-center gap-2 sm:w-auto";

const filterClass = (active: boolean) =>
  `border hover:bg-purple-50 hover:text-purple-500 hover:cursor-pointer border-gray-200 h-10 rounded-md p-6 py-1.5 text-center transition-all ${
    active ? "bg-purple-100 text-purple-600" : "bg-white text-slate-700"
  }`;

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      aria-label={label}
      className={filterClass(value !== "")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{value ? "All" : label}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function showLimitReachedToast() {
  toast.error(
    <div className="flex flex-col gap-2">
      <span className="font-semibold">Free plan limit reached!</span>
      <span className="text-sm">
        Upgrade to Pro for unlimited inventory items.{" "}
        <Link
          href="/upgrade"
          className="text-purple-500 hover:text-purple-600 underline"
        >
          Upgrade now
        </Link>
      </span>
    </div>,
    {
      duration: 5000,
      style: {
        background: "#F9FAFB",
        color: "#1F2937",
        border: "1px solid #E5E7EB",
      },
    },
  );
}

export default function Inventory() {
  const {
    products,
    isPro,
    isOverLimit,
    addProduct,
    updateProduct,
    deleteProducts,
    importProducts,
  } = useInventory();

  const [searchWord, setSearchWord] = useState("");
  const [status, setStatus] = useState("");
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");

  const [form, setForm] = useState<FormState>(null);
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showImportExport, setShowImportExport] = useState(false);
  const [showDowngradeWarning, setShowDowngradeWarning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOverLimit) setShowDowngradeWarning(true);
  }, [isOverLimit]);

  const filteredProducts = useMemo(() => {
    const search = searchWord.toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(search) &&
        (status === "" || product.status === status) &&
        (platform === "" || product.platform === platform) &&
        (category === "" || product.category === category),
    );
  }, [products, searchWord, status, platform, category]);

  const selectAll =
    filteredProducts.length > 0 &&
    filteredProducts.every((p) => selectedProducts.includes(p.id));

  const exitEditMode = () => {
    setIsEditMode(false);
    setSelectedProducts([]);
  };

  const handleSubmitProduct = async (product: Product) => {
    try {
      if (form?.mode === "edit") {
        await updateProduct(product);
        toast.success("Product updated successfully!");
      } else {
        await addProduct(product);
        toast.success("Product added successfully!");
      }
      setForm(null);
    } catch (error) {
      if (error instanceof ItemLimitError) {
        showLimitReachedToast();
      } else {
        console.error("Error saving product:", error);
        toast.error("Couldn't save the product. Please try again.");
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteProducts(pendingDelete);
      toast.success(
        pendingDelete.length === 1
          ? "Product deleted successfully!"
          : "Selected products deleted successfully!",
      );
      exitEditMode();
    } catch (error) {
      console.error("Error deleting products:", error);
      toast.error("Couldn't delete. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProducts((selected) =>
      selected.includes(productId)
        ? selected.filter((id) => id !== productId)
        : [...selected, productId],
    );
  };

  const handleSelectAll = () => {
    setSelectedProducts(selectAll ? [] : filteredProducts.map((p) => p.id));
  };

  const exportToCSV = () => {
    downloadFile(
      productsToCSV(products),
      `inventory_export_${formatDate(new Date())}.csv`,
    );
    setShowImportExport(false);
  };

  const importFromCSV = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-importing the same file
    if (!file) return;

    try {
      const items = parseProductsCSV(await file.text());
      if (items.length === 0) {
        toast.error("No items found in that file.");
        return;
      }
      await importProducts(items);
      toast.success(`Imported ${items.length} items!`);
    } catch (error) {
      if (error instanceof ItemLimitError) {
        toast.error(
          "Import/Export is a Pro feature. Please upgrade to continue.",
        );
      } else {
        console.error("Import error:", error);
        toast.error("Error importing items. Please try again.");
      }
    } finally {
      setShowImportExport(false);
    }
  };

  const pendingDeleteNames = (pendingDelete ?? []).map(
    (id) => products.find((p) => p.id === id)?.name ?? "",
  );

  return (
    <>
      <Header pageTitle="Inventory" />

      <div className="mx-8 my-8">
        <div className="xl:flex xl:items-center xl:gap-5">
          <input
            type="text"
            placeholder="Search"
            aria-label="Search products"
            value={searchWord}
            onChange={(event) => setSearchWord(event.target.value)}
            className="border px-5 py-1.5 xl:w-4/12 border-gray-200 w-full rounded-lg flex"
          />

          <div className="ml-auto mt-4 flex flex-wrap gap-3 xl:mt-0 xl:flex-nowrap">
            <div className="gap-3 flex">
              {isPro && (
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={importFromCSV}
                    className="hidden"
                  />
                  <button
                    className={`${buttonClass} h-[38px] min-w-[38px]`}
                    onClick={() => setShowImportExport((open) => !open)}
                  >
                    <DownloadIcon />
                    <span className="hidden sm:inline">Import/Export</span>
                  </button>
                  {showImportExport && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setShowImportExport(false)}
                      />
                      <div className="absolute left-0 sm:right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-20">
                        <div className="py-1">
                          <button
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <UploadIcon />
                            <span className="ml-2">Import CSV</span>
                          </button>
                          <button
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={exportToCSV}
                          >
                            <DownloadIcon />
                            <span className="ml-2">Export CSV</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
              <button
                onClick={() => setForm({ mode: "add" })}
                className={buttonClass}
              >
                <PlusIcon />
                <span className="hidden sm:inline">Add Product</span>
              </button>
              {isEditMode && selectedProducts.length > 0 && (
                <button
                  onClick={() => setPendingDelete(selectedProducts)}
                  className="border bg-red-500 text-white hover:cursor-pointer hover:bg-red-600 border-gray-200 rounded-md px-3 py-1.5 text-center transition-all"
                >
                  Delete Selected
                </button>
              )}
              {isEditMode && (
                <button
                  onClick={handleSelectAll}
                  className="border bg-purple-500 text-white hover:cursor-pointer hover:bg-purple-600 border-gray-200 rounded-md px-3 py-1.5 text-center transition-all"
                >
                  {selectAll ? "Deselect All" : "Select All"}
                </button>
              )}
              <button
                onClick={isEditMode ? exitEditMode : () => setIsEditMode(true)}
                className="border bg-green-500 text-white hover:cursor-pointer hover:bg-green-600 border-gray-200 rounded-md px-3 py-1.5 text-center transition-all"
              >
                {isEditMode ? "Done" : "Edit"}
              </button>
            </div>
            <FilterSelect
              label="Status"
              value={status}
              options={PRODUCT_STATUSES}
              onChange={setStatus}
            />
            <FilterSelect
              label="Platform"
              value={platform}
              options={PLATFORMS}
              onChange={setPlatform}
            />
            <FilterSelect
              label="Category"
              value={category}
              options={PRODUCT_CATEGORIES}
              onChange={setCategory}
            />
          </div>
        </div>

        <Table
          filteredProducts={filteredProducts}
          handleStartEditing={(product) => setForm({ mode: "edit", product })}
          deleteProduct={(id) => setPendingDelete([id])}
          handleSelectProduct={handleSelectProduct}
          selectedProducts={selectedProducts}
          isEditMode={isEditMode}
          selectAll={selectAll}
          handleSelectAll={handleSelectAll}
        />

        <MobileTable
          filteredProducts={filteredProducts}
          handleStartEditing={(product) => setForm({ mode: "edit", product })}
          deleteProduct={(id) => setPendingDelete([id])}
          handleSelectProduct={handleSelectProduct}
          selectedProducts={selectedProducts}
          isEditMode={isEditMode}
        />
      </div>

      {form && (
        <ProductFormModal
          product={form.mode === "edit" ? form.product : undefined}
          onClose={() => setForm(null)}
          onSubmit={handleSubmitProduct}
        />
      )}

      {pendingDelete && (
        <ConfirmDeleteModal
          names={pendingDeleteNames}
          onCancel={() => setPendingDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {showDowngradeWarning && (
        <DowngradeWarningModal
          totalItems={products.length}
          onClose={() => setShowDowngradeWarning(false)}
        />
      )}
    </>
  );
}
