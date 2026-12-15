import { useState, type FormEvent } from "react";
import Modal from "@/app/components/Modal";
import { PLATFORMS } from "@/app/constants";
import type { Product } from "@/app/types";
import { formatDate, normalizeDate, toInputDate } from "@/app/utils/dateUtils";
import { formatCurrency } from "@/app/utils/format";
import { estimateFees, profitOf } from "@/app/utils/profit";

const toNumber = (value: string) => (value === "" ? null : Number(value));

/** Quick form for recording a sale without opening the full product form. */
export default function SellModal({
  product,
  onClose,
  onSubmit,
}: {
  product: Product;
  onClose: () => void;
  onSubmit: (product: Product) => Promise<void>;
}) {
  const [salePrice, setSalePrice] = useState("");
  const [platform, setPlatform] = useState(product.platform ?? "");
  const [saleDate, setSaleDate] = useState(toInputDate(formatDate(new Date())));
  const [fees, setFees] = useState("");
  const [shippingCost, setShippingCost] = useState("");
  const [saving, setSaving] = useState(false);

  const sold: Product = {
    ...product,
    status: "Sold",
    salePrice: toNumber(salePrice),
    platform: platform || null,
    saleDate: normalizeDate(saleDate) || null,
    fees: toNumber(fees),
    shippingCost: toNumber(shippingCost),
  };
  const estimate = estimateFees(platform, sold.salePrice, product.category);
  const profit = profitOf(sold);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    await onSubmit(sold);
    setSaving(false);
  };

  return (
    <Modal onClose={onClose}>
      <form className="p-6" onSubmit={handleSubmit}>
        <h3 className="pr-8 text-lg font-bold text-fg">Mark as sold</h3>
        <p className="mt-1 truncate text-sm text-fg-muted">
          {product.name} · bought for {formatCurrency(product.purchasePrice)}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="sell-price" className="label">
              Sale price
            </label>
            <input
              id="sell-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              required
              autoFocus
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="sell-platform" className="label">
              Platform
            </label>
            <select
              id="sell-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="input"
            >
              <option value="">None</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sell-date" className="label">
              Sale date
            </label>
            <input
              id="sell-date"
              type="date"
              required
              value={saleDate}
              onChange={(e) => setSaleDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="sell-fees" className="label">
              Platform fees
            </label>
            <input
              id="sell-fees"
              type="number"
              min="0"
              step="0.01"
              placeholder={estimate > 0 ? `~${estimate.toFixed(2)}` : "0.00"}
              value={fees}
              onChange={(e) => setFees(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="sell-shipping" className="label">
              Your shipping cost
            </label>
            <input
              id="sell-shipping"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={shippingCost}
              onChange={(e) => setShippingCost(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <p className="label">Net profit</p>
            <p
              className={`flex h-[38px] items-center text-lg font-bold tabular-nums ${
                profit == null
                  ? "text-fg-subtle"
                  : profit < 0
                    ? "text-red-400"
                    : "text-emerald-400"
              }`}
            >
              {profit == null ? "—" : formatCurrency(profit)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-fg-subtle">
          Leave fees blank to use the estimate.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving..." : "Mark as sold"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
