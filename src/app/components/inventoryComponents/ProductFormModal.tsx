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

const baseInputClass =
  "p-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500";
const inputClass = `${baseInputClass} w-full`;
const smallInputClass = `${baseInputClass} sm:w-32 w-24`;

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
    <div className="mb-4">
      <label
        htmlFor={id}
        className="block mb-2 text-sm font-medium text-gray-900"
      >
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
      <div className="px-6 py-6">
        <h3 className="mb-4 text-xl font-bold text-gray-900">
          {product ? `Edit ${product.name}` : "Add Product"}
        </h3>
        <form
          className="space-y-6"
          onSubmit={handleSubmit((values) =>
            onSubmit(toProduct(values, product)),
          )}
        >
          {errorMessages.map((message) => (
            <p
              key={message}
              className="text-purple-500 mb-2 px-4 py-2 bg-purple-50 rounded-lg font-bold text-sm"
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
              className={inputClass}
            />
          </Field>

          <div className="flex justify-between">
            <Field id="size" label="Size">
              <input
                id="size"
                type="text"
                {...register("size")}
                className={smallInputClass}
              />
            </Field>
            <Field id="sku" label="SKU">
              <input
                id="sku"
                type="text"
                {...register("sku")}
                className={smallInputClass}
              />
            </Field>
            <Field id="status" label="Status">
              <select
                id="status"
                {...register("status")}
                className={smallInputClass}
              >
                {PRODUCT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="flex justify-between">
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
                className={smallInputClass}
              />
            </Field>
            <Field id="salePrice" label="Sale Price">
              <input
                id="salePrice"
                type="number"
                step={0.01}
                {...register("salePrice", { valueAsNumber: true })}
                className={smallInputClass}
              />
            </Field>
            <Field id="platform" label="Platform">
              <select
                id="platform"
                {...register("platform")}
                className={smallInputClass}
              >
                <option value="">Select Platform</option>
                {PLATFORMS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="flex gap-3 justify-between">
            <Field id="category" label="Category">
              <select
                id="category"
                {...register("category")}
                className={smallInputClass}
              >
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
                className={smallInputClass}
              />
            </Field>
            <Field id="saleDate" label="Sale Date">
              <input
                id="saleDate"
                type="date"
                {...register("saleDate")}
                className={smallInputClass}
              />
            </Field>
          </div>

          <Field id="notes" label="Notes">
            <textarea
              id="notes"
              maxLength={32}
              {...register("notes")}
              className={inputClass}
            />
          </Field>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-green-500 hover:bg-green-600 border border-green-600 py-1.5 text-center text-white transition-all disabled:opacity-60"
          >
            {product ? "Save Changes" : "Create"}
          </button>
        </form>
      </div>
    </Modal>
  );
}
