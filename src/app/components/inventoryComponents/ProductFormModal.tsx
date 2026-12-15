import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import Modal from "@/app/components/Modal";
import type { Product, ProductCategory, ProductStatus } from "@/app/types";
import {
  PLATFORMS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
} from "@/app/constants";
import { formatDate, normalizeDate, toInputDate } from "@/app/utils/dateUtils";

interface FormValues {
  name: string;
  size: string;
  sku: string;
  status: ProductStatus;
  /** NaN when left blank (react-hook-form `valueAsNumber`). */
  purchasePrice: number;
  salePrice: number;
  platform: string;
  category: string;
  /** "YYYY-MM-DD", as <input type="date"> uses. */
  purchaseDate: string;
  saleDate: string;
  notes: string;
}

function toFormValues(product?: Product): Partial<FormValues> {
  if (!product) return { status: "Unlisted" };
  return {
    name: product.name,
    size: product.size ?? "",
    sku: product.sku ?? "",
    status: product.status ?? "Unlisted",
    purchasePrice: product.purchasePrice,
    salePrice: product.salePrice ?? NaN,
    platform: product.platform ?? "",
    category: product.category ?? "",
    purchaseDate: toInputDate(product.purchaseDate),
    saleDate: toInputDate(product.saleDate),
    notes: product.notes ?? "",
  };
}

function toProduct(values: FormValues, existing?: Product): Product {
  const salePrice = Number.isNaN(values.salePrice) ? null : values.salePrice;
  return {
    id: existing?.id ?? uuidv4(),
    dateAdded: existing?.dateAdded ?? formatDate(new Date()),
    name: values.name.trim(),
    size: values.size,
    sku: values.sku,
    // Anything with a sale price has been sold.
    status: salePrice != null ? "Sold" : values.status,
    purchasePrice: values.purchasePrice,
    salePrice,
    platform: values.platform || null,
    category: (values.category || null) as ProductCategory,
    purchaseDate: normalizeDate(values.purchaseDate),
    saleDate: normalizeDate(values.saleDate) || null,
    notes: values.notes || null,
  };
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Add-product form, or edit-product form when `product` is given. */
export default function ProductFormModal({
  product,
  onClose,
  onSubmit,
}: {
  product?: Product;
  onClose: () => void;
  onSubmit: (product: Product) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: toFormValues(product) });

  const errorMessages = [errors.name, errors.purchasePrice, errors.purchaseDate]
    .map((error) => error?.message)
    .filter(Boolean);

  return (
    <Modal onClose={onClose}>
      <div className="p-6">
        <h3 className="mb-5 pr-8 text-lg font-bold text-slate-900">
          {product ? `Edit ${product.name}` : "Add Product"}
        </h3>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) =>
            onSubmit(toProduct(values, product)),
          )}
        >
          {errorMessages.map((message) => (
            <p
              key={message}
              className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
            >
              • {message}
            </p>
          ))}

          <Field id="name" label="Product Name">
            <input
              id="name"
              {...register("name", {
                required: "Product name is required",
                validate: (v) => v.trim() !== "" || "Product name is required",
              })}
              className="input"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="size" label="Size">
              <input
                id="size"
                type="text"
                {...register("size")}
                className="input"
              />
            </Field>
            <Field id="sku" label="SKU">
              <input
                id="sku"
                type="text"
                {...register("sku")}
                className="input"
              />
            </Field>
            <Field id="status" label="Status">
              <select id="status" {...register("status")} className="input">
                {PRODUCT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="purchasePrice" label="Purchase Price">
              <input
                id="purchasePrice"
                type="number"
                step={0.01}
                {...register("purchasePrice", {
                  valueAsNumber: true,
                  validate: (v) =>
                    (!Number.isNaN(v) && v >= 0) ||
                    "Purchase price is required",
                })}
                className="input"
              />
            </Field>
            <Field id="salePrice" label="Sale Price">
              <input
                id="salePrice"
                type="number"
                step={0.01}
                {...register("salePrice", { valueAsNumber: true })}
                className="input"
              />
            </Field>
            <Field id="platform" label="Platform">
              <select id="platform" {...register("platform")} className="input">
                <option value="">Select Platform</option>
                {PLATFORMS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="category" label="Category">
              <select id="category" {...register("category")} className="input">
                <option value="">Select Category</option>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="purchaseDate" label="Purchase Date">
              <input
                id="purchaseDate"
                type="date"
                {...register("purchaseDate", {
                  required: "Purchase date is required",
                })}
                className="input"
              />
            </Field>
            <Field id="saleDate" label="Sale Date">
              <input
                id="saleDate"
                type="date"
                {...register("saleDate")}
                className="input"
              />
            </Field>
          </div>

          <Field id="notes" label="Notes">
            <textarea
              id="notes"
              maxLength={32}
              {...register("notes")}
              className="input"
            />
          </Field>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full"
          >
            {isSubmitting
              ? "Saving..."
              : product
                ? "Save Changes"
                : "Add Product"}
          </button>
        </form>
      </div>
    </Modal>
  );
}
