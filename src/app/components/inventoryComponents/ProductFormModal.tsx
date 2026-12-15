import { useEffect, useState, type ReactNode } from "react";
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
import { formatCurrency } from "@/app/utils/format";
import { ESTIMATE_ASSUMPTIONS, estimateFees } from "@/app/utils/profit";

interface FormValues {
  name: string;
  size: string;
  sku: string;
  status: ProductStatus;
  /** NaN when left blank (react-hook-form `valueAsNumber`). */
  purchasePrice: number;
  salePrice: number;
  fees: number;
  shippingCost: number;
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
    fees: product.fees ?? NaN,
    shippingCost: product.shippingCost ?? NaN,
    platform: product.platform ?? "",
    category: product.category ?? "",
    purchaseDate: toInputDate(product.purchaseDate),
    saleDate: toInputDate(product.saleDate),
    notes: product.notes ?? "",
  };
}

/** Blank / NaN form numbers count as 0. */
const num = (n: unknown) => (typeof n === "number" && !Number.isNaN(n) ? n : 0);

const numberOrNull = (n: number) => (Number.isNaN(n) ? null : n);

/** `feesEdited` false means the fee field holds our estimate: store null so it
 *  keeps being estimated (and is labelled as such). */
function toProduct(
  values: FormValues,
  feesEdited: boolean,
  existing?: Product,
): Product {
  const salePrice = numberOrNull(values.salePrice);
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
    fees: salePrice != null && feesEdited ? numberOrNull(values.fees) : null,
    shippingCost: salePrice != null ? numberOrNull(values.shippingCost) : null,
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
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: toFormValues(product) });

  // Fees follow the platform's standard rate until the user types their own.
  const [feesEdited, setFeesEdited] = useState(product?.fees != null);
  const [purchasePrice, salePrice, platform, category, fees, shippingCost] =
    watch([
      "purchasePrice",
      "salePrice",
      "platform",
      "category",
      "fees",
      "shippingCost",
    ]);
  const estimate = estimateFees(platform, salePrice, category);
  useEffect(() => {
    if (!feesEdited) setValue("fees", estimate > 0 ? estimate : NaN);
  }, [estimate, feesEdited, setValue]);

  const isSold = num(salePrice) > 0;
  const netProfit = isSold
    ? num(salePrice) - num(purchasePrice) - num(fees) - num(shippingCost)
    : null;

  const errorMessages = [errors.name, errors.purchasePrice, errors.purchaseDate]
    .map((error) => error?.message)
    .filter(Boolean);

  return (
    <Modal onClose={onClose}>
      <div className="p-6">
        <h3 className="mb-5 pr-8 text-lg font-bold text-fg">
          {product ? `Edit ${product.name}` : "Add Product"}
        </h3>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) =>
            onSubmit(toProduct(values, feesEdited, product)),
          )}
        >
          {errorMessages.map((message) => (
            <p
              key={message}
              className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300"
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
            <Field id="category" label="Category">
              <select id="category" {...register("category")} className="input">
                <option value="">None</option>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <fieldset className="rounded-xl border border-line/[0.08] p-4">
            <legend className="eyebrow px-1">Purchase</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="purchasePrice" label="Price">
                <input
                  id="purchasePrice"
                  type="number"
                  step={0.01}
                  placeholder="0.00"
                  {...register("purchasePrice", {
                    valueAsNumber: true,
                    validate: (v) =>
                      (!Number.isNaN(v) && v >= 0) ||
                      "Purchase price is required",
                  })}
                  className="input"
                />
              </Field>
              <Field id="purchaseDate" label="Date">
                <input
                  id="purchaseDate"
                  type="date"
                  {...register("purchaseDate", {
                    required: "Purchase date is required",
                  })}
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
          </fieldset>

          <fieldset className="rounded-xl border border-line/[0.08] p-4">
            <legend className="eyebrow px-1">Sale</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="salePrice" label="Price">
                <input
                  id="salePrice"
                  type="number"
                  step={0.01}
                  placeholder="Not sold"
                  {...register("salePrice", { valueAsNumber: true })}
                  className="input"
                />
              </Field>
              <Field id="platform" label="Platform">
                <select
                  id="platform"
                  {...register("platform")}
                  className="input"
                >
                  <option value="">None</option>
                  {PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="saleDate" label="Date">
                <input
                  id="saleDate"
                  type="date"
                  {...register("saleDate")}
                  className="input"
                />
              </Field>
            </div>

            {isSold && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="fees" className="label">
                      Platform fees
                    </label>
                    {feesEdited && estimate > 0 && (
                      <button
                        type="button"
                        className="mb-1.5 text-[11px] font-semibold text-purple-300 hover:text-purple-200"
                        onClick={() => setFeesEdited(false)}
                      >
                        Use estimate
                      </button>
                    )}
                  </div>
                  <input
                    id="fees"
                    type="number"
                    step={0.01}
                    placeholder="0.00"
                    {...register("fees", {
                      valueAsNumber: true,
                      onChange: () => setFeesEdited(true),
                    })}
                    className="input"
                  />
                </div>
                <Field id="shippingCost" label="Your shipping cost">
                  <input
                    id="shippingCost"
                    type="number"
                    step={0.01}
                    placeholder="0.00"
                    {...register("shippingCost", { valueAsNumber: true })}
                    className="input"
                  />
                </Field>
                <div>
                  <p className="label">Net profit</p>
                  <p
                    className={`flex h-[38px] items-center rounded-lg px-3 text-sm font-bold tabular-nums ring-1 ring-inset ${
                      (netProfit ?? 0) < 0
                        ? "bg-red-500/10 text-red-300 ring-red-500/20"
                        : "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20"
                    }`}
                  >
                    {formatCurrency(netProfit ?? 0)}
                  </p>
                </div>
                {!feesEdited && (
                  <p className="text-xs text-fg-subtle sm:col-span-3">
                    {estimate > 0 && ESTIMATE_ASSUMPTIONS[platform]
                      ? `Fees estimated for ${ESTIMATE_ASSUMPTIONS[platform]}. Type your exact fees to override.`
                      : "Pick a platform to estimate fees, or enter them yourself."}
                  </p>
                )}
              </div>
            )}
          </fieldset>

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
