"use client";
import { Download, Plus, Upload } from "lucide-react";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-hot-toast";
import Header from "@/app/components/Header";
import Table from "@/app/components/inventoryComponents/Table";
import MobileTable from "@/app/components/inventoryComponents/MobileTable";
import ProductFormModal from "@/app/components/inventoryComponents/ProductFormModal";
import SellModal from "@/app/components/inventoryComponents/SellModal";
import ConfirmDeleteModal from "@/app/components/inventoryComponents/ConfirmDeleteModal";
import DowngradeWarningModal from "@/app/components/inventoryComponents/DowngradeWarningModal";
import { ItemLimitError, useInventory } from "@/app/hooks/useInventory";
import { downloadFile, parseProductsCSV, productsToCSV } from "@/app/utils/csv";
import { formatDate } from "@/app/utils/dateUtils";
import {
  FREE_ITEM_LIMIT,
  PLATFORMS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
} from "@/app/constants";
import {
  nextSort,
  SORT_OPTIONS,
  sortProducts,
  type Sort,
} from "@/app/utils/sort";
import { daysHeld, isSold } from "@/app/utils/stats";
import type { Product } from "@/app/types";

/** Which product form is open: none, a new product, or editing one. */
type FormState = null | { mode: "add" } | { mode: "edit"; product: Product };

const AGE_FILTERS = ["30+ days", "60+ days", "90+ days"];

const filterClass = (active: boolean) =>
  `input w-auto cursor-pointer pr-8 ${
    active ? "border-purple-500/40 bg-purple-500/10 text-purple-300" : ""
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
          className="text-purple-400 hover:text-purple-300 underline"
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    products,
    isPro,
    isOverLimit,
    addProduct,
    duplicateProduct,
    updateProduct,
    setStatus: setProductStatus,
    deleteProducts,
    importProducts,
  } = useInventory();

  const [searchWord, setSearchWord] = useState("");
  const [status, setStatus] = useState("");
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");
  const [age, setAge] = useState("");
  const [sort, setSort] = useState<Sort | null>(null);

  const [form, setForm] = useState<FormState>(null);
  const [selling, setSelling] = useState<Product | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showImportExport, setShowImportExport] = useState(false);
  const [showDowngradeWarning, setShowDowngradeWarning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOverLimit) setShowDowngradeWarning(true);
  }, [isOverLimit]);

  // Quick search and the setup guide link here with ?add=1 or ?item=<id>.
  const wantsAdd = searchParams.get("add") === "1";
  const wantedItemId = searchParams.get("item");
  useEffect(() => {
    if (wantsAdd) {
      setForm({ mode: "add" });
    } else if (wantedItemId) {
      const product = products.find((p) => p.id === wantedItemId);
      if (!product) return; // still loading, or deleted
      setForm({ mode: "edit", product });
    } else {
      return;
    }
    router.replace("/inventory", { scroll: false });
  }, [wantsAdd, wantedItemId, products, router]);

  const filteredProducts = useMemo(() => {
    const search = searchWord.toLowerCase();
    const matching = products.filter(
      (product) =>
        product.name.toLowerCase().includes(search) &&
        (status === "" || product.status === status) &&
        (platform === "" || product.platform === platform) &&
        (category === "" || product.category === category) &&
        // The age filter finds slow movers, so it only matches unsold items.
        (age === "" ||
          (!isSold(product) && (daysHeld(product) ?? -1) >= parseInt(age))),
    );
    return sortProducts(matching, sort);
  }, [products, searchWord, status, platform, category, age, sort]);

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

  const handleDuplicate = async (product: Product) => {
    try {
      await duplicateProduct(product.id);
      toast.success(`${product.name} duplicated`);
    } catch (error) {
      if (error instanceof ItemLimitError) {
        showLimitReachedToast();
      } else {
        console.error("Error duplicating product:", error);
        toast.error("Couldn't duplicate the item. Please try again.");
      }
    }
  };

  const handleSell = async (product: Product) => {
    try {
      await updateProduct(product);
      toast.success(`${product.name} marked as sold!`);
      setSelling(null);
    } catch (error) {
      console.error("Error marking product as sold:", error);
      toast.error("Couldn't save the sale. Please try again.");
    }
  };

  const handleBulkStatus = async (newStatus: "Unlisted" | "Listed") => {
    const changeable = products.filter(
      (p) => selectedProducts.includes(p.id) && p.salePrice == null,
    ).length;
    const skipped = selectedProducts.length - changeable;
    if (changeable === 0) {
      toast.error("Those items are already sold.");
      return;
    }
    try {
      await setProductStatus(selectedProducts, newStatus);
      toast.success(
        `${changeable} ${changeable === 1 ? "item" : "items"} set to ${newStatus}` +
          (skipped > 0 ? `, ${skipped} sold skipped` : ""),
      );
      exitEditMode();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Couldn't update the status. Please try again.");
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

  const importExportMenu = isPro && (
    <div className="relative">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={importFromCSV}
        className="hidden"
      />
      <button
        className="btn-secondary"
        onClick={() => setShowImportExport((open) => !open)}
        aria-expanded={showImportExport}
      >
        <Download size={15} />
        <span className="hidden sm:inline">Import/Export</span>
      </button>
      {showImportExport && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowImportExport(false)}
          />
          <div className="absolute right-0 z-20 mt-2 w-44 animate-scale-in rounded-lg border border-line/10 bg-surface-2 p-1 shadow-2xl">
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-[13px] text-fg hover:bg-white/[0.06]"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              Import CSV
            </button>
            <button
              className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-[13px] text-fg hover:bg-white/[0.06]"
              onClick={exportToCSV}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      <Header
        pageTitle="Inventory"
        description={`${products.length} ${
          products.length === 1 ? "item" : "items"
        }${isPro ? "" : ` of ${FREE_ITEM_LIMIT} on the free plan`}`}
        actions={
          <>
            {importExportMenu}
            <button
              onClick={() => setForm({ mode: "add" })}
              className="btn-primary"
            >
              <Plus size={15} />
              Add Product
            </button>
          </>
        }
      />

      <div className="mx-5 sm:mx-8 my-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={searchWord}
            onChange={(event) => setSearchWord(event.target.value)}
            className="input xl:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-2 xl:ml-auto">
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
            <FilterSelect
              label="Time held"
              value={age}
              options={AGE_FILTERS}
              onChange={setAge}
            />
            {/* On wide screens the table's column headers do this. */}
            <select
              aria-label="Sort"
              className={`${filterClass(sort !== null)} xl:hidden`}
              value={sort ? `${sort.key}-${sort.direction}` : ""}
              onChange={(e) =>
                setSort(
                  SORT_OPTIONS.find(
                    ({ sort: s }) =>
                      `${s.key}-${s.direction}` === e.target.value,
                  )?.sort ?? null,
                )
              }
            >
              <option value="">{sort ? "Default order" : "Sort"}</option>
              {SORT_OPTIONS.map(({ label, sort: s }) => (
                <option key={label} value={`${s.key}-${s.direction}`}>
                  {label}
                </option>
              ))}
            </select>

            <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />

            {isEditMode && (
              <button onClick={handleSelectAll} className="btn-secondary">
                {selectAll ? "Deselect All" : "Select All"}
              </button>
            )}
            {isEditMode && selectedProducts.length > 0 && (
              <select
                aria-label="Set status of selected items"
                className="input w-auto cursor-pointer pr-8"
                value=""
                onChange={(e) =>
                  handleBulkStatus(e.target.value as "Unlisted" | "Listed")
                }
              >
                <option value="" disabled>
                  Set status
                </option>
                <option value="Listed">Listed</option>
                <option value="Unlisted">Unlisted</option>
              </select>
            )}
            {isEditMode && selectedProducts.length > 0 && (
              <button
                onClick={() => setPendingDelete(selectedProducts)}
                className="btn-danger"
              >
                Delete {selectedProducts.length}
              </button>
            )}
            <button
              onClick={isEditMode ? exitEditMode : () => setIsEditMode(true)}
              className={isEditMode ? "btn-primary" : "btn-secondary"}
            >
              {isEditMode ? "Done" : "Select"}
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-4 rounded-full bg-purple-500/10 p-3 text-purple-300">
              <Plus size={15} />
            </div>
            <h2 className="font-semibold text-fg">No products yet</h2>
            <p className="mt-1 max-w-sm text-sm text-fg-muted text-wrap">
              Add your first item to start tracking purchases, sales and profit.
            </p>
            <button
              onClick={() => setForm({ mode: "add" })}
              className="btn-primary mt-5"
            >
              Add Product
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="card mt-6 px-6 py-10 text-center text-sm text-fg-muted">
            No products match your search or filters.
          </p>
        ) : (
          <>
            <Table
              filteredProducts={filteredProducts}
              handleStartEditing={(product) =>
                setForm({ mode: "edit", product })
              }
              handleSell={setSelling}
              handleDuplicate={handleDuplicate}
              deleteProduct={(id) => setPendingDelete([id])}
              handleSelectProduct={handleSelectProduct}
              selectedProducts={selectedProducts}
              isEditMode={isEditMode}
              selectAll={selectAll}
              handleSelectAll={handleSelectAll}
              sort={sort}
              onSort={(key) => setSort((current) => nextSort(current, key))}
            />

            <MobileTable
              filteredProducts={filteredProducts}
              handleStartEditing={(product) =>
                setForm({ mode: "edit", product })
              }
              handleSell={setSelling}
              handleDuplicate={handleDuplicate}
              deleteProduct={(id) => setPendingDelete([id])}
              handleSelectProduct={handleSelectProduct}
              selectedProducts={selectedProducts}
              isEditMode={isEditMode}
            />
          </>
        )}
      </div>

      {form && (
        <ProductFormModal
          key={form.mode === "edit" ? form.product.id : "new"}
          product={form.mode === "edit" ? form.product : undefined}
          onClose={() => setForm(null)}
          onSubmit={handleSubmitProduct}
        />
      )}

      {selling && (
        <SellModal
          product={selling}
          onClose={() => setSelling(null)}
          onSubmit={handleSell}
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
