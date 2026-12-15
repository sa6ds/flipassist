"use client";
import Header from "@/app/components/Header";
import { toast } from "react-hot-toast";
import { useState } from "react";
import {
  calculateFee,
  EBAY_CATEGORIES,
  GOAT_LOCATION_FEES,
  PLATFORMS,
} from "@/app/utils/fees";
import { DollarIcon } from "@/app/components/icons";
import { formatCurrency } from "@/app/utils/format";

export default function Calculator() {
  const [purchasePrice, setPurchasePrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [shippingCost, setShippingCost] = useState("");
  const [stockXLevel, setStockXLevel] = useState("1");
  const [profit, setProfit] = useState<number | null>(null);
  const [platformFee, setPlatformFee] = useState<number | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState(PLATFORMS[0]);
  const [location, setLocation] = useState("United States (drop-off)");
  const [sellerRating, setSellerRating] = useState("90");
  const [category, setCategory] = useState("Most categories");
  const [totalReceived, setTotalReceived] = useState<number | null>(null);

  const calculateProfit = () => {
    if (!purchasePrice || !salePrice) {
      toast.error("Please enter both purchase and sale price");
      return;
    }

    const purchase = Number.parseFloat(purchasePrice);
    const sale = Number.parseFloat(salePrice);
    const shipping = Number.parseFloat(shippingCost) || 0;

    if (isNaN(purchase) || isNaN(sale)) {
      toast.error("Please enter valid numbers");
      return;
    }

    const fee = calculateFee(selectedPlatform.id, {
      sale,
      shipping,
      stockXLevel,
      goatLocation: location,
      goatSellerRating: sellerRating,
      ebayCategory: category,
    });

    const totalProfit =
      sale -
      fee -
      purchase -
      (selectedPlatform.buyerPaysShipping ? 0 : shipping);
    setProfit(totalProfit);
    setPlatformFee(fee);
    setTotalReceived(sale - fee);

    if (totalProfit > 0) {
      toast.success(`Profit calculated: $${totalProfit.toFixed(2)}`);
    } else {
      toast("Loss calculated: $" + totalProfit.toFixed(2), {
        icon: "📉",
        style: {
          background: "#FEE2E2",
          color: "#991B1B",
        },
      });
    }
  };

  // Every platform side by side, using the options picked on each tab.
  const sale = Number.parseFloat(salePrice) || 0;
  const purchase = Number.parseFloat(purchasePrice) || 0;
  const shipping = Number.parseFloat(shippingCost) || 0;
  const comparison = PLATFORMS.map((platform) => {
    const fee = calculateFee(platform.id, {
      sale,
      shipping,
      stockXLevel,
      goatLocation: location,
      goatSellerRating: sellerRating,
      ebayCategory: category,
    });
    const payout = sale - fee - (platform.buyerPaysShipping ? 0 : shipping);
    return { platform, fee, payout, profit: payout - purchase };
  }).sort((a, b) => b.payout - a.payout);

  const platformHint: Record<string, string> = {
    stockx: "StockX fees vary by seller level",
    goat: "GOAT fees include location-based charges",
    ebay: "eBay fees depend on category",
    grailed: "Grailed charges a flat fee",
    mercari: "Mercari charges 10% of sale price plus shipping",
  };

  return (
    <>
      <Header
        pageTitle="Calculators"
        description="Estimate fees and profit before you list."
      />

      <div className="mx-5 sm:mx-8 my-8 grid gap-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-3">
          <div
            role="tablist"
            className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-white/[0.05] p-1 sm:grid-cols-5"
          >
            {PLATFORMS.map((platform) => {
              const active = selectedPlatform.id === platform.id;
              return (
                <button
                  key={platform.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPlatform(platform)}
                  className={`rounded-md px-2 py-1.5 text-sm transition-all ${
                    active
                      ? "bg-surface font-semibold text-fg shadow-sm"
                      : "text-fg-muted hover:text-fg"
                  }`}
                >
                  {platform.name}
                </button>
              );
            })}
          </div>

          <div className="mb-6 flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${selectedPlatform.color}`}
            >
              <DollarIcon size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-fg">{selectedPlatform.name}</h2>
              <p className="text-sm text-fg-muted text-wrap">
                {platformHint[selectedPlatform.id]}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {selectedPlatform.id === "ebay" && (
              <div className="md:col-span-2">
                <label htmlFor="ebay-category" className="label">
                  Category
                </label>
                <select
                  id="ebay-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input"
                >
                  {EBAY_CATEGORIES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedPlatform.id === "goat" && (
              <>
                <div>
                  <label htmlFor="goat-location" className="label">
                    Location
                  </label>
                  <select
                    id="goat-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input"
                  >
                    {Object.keys(GOAT_LOCATION_FEES).map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="goat-rating" className="label">
                    Seller Rating
                  </label>
                  <select
                    id="goat-rating"
                    value={sellerRating}
                    onChange={(e) => setSellerRating(e.target.value)}
                    className="input"
                  >
                    <option value="90">90 or above (9.5%)</option>
                    <option value="70-89">70-89 (15%)</option>
                    <option value="50-69">50-69 (20%)</option>
                    <option value="below 50">Below 50 (25%)</option>
                  </select>
                </div>
              </>
            )}

            {selectedPlatform.id === "stockx" && (
              <div className="md:col-span-2">
                <label htmlFor="stockx-level" className="label">
                  Seller Level
                </label>
                <select
                  id="stockx-level"
                  value={stockXLevel}
                  onChange={(e) => setStockXLevel(e.target.value)}
                  className="input"
                >
                  <option value="1">Level 1 (9%)</option>
                  <option value="2">Level 2 (8.5%)</option>
                  <option value="3">Level 3 (8%)</option>
                  <option value="4">Level 4 (7.5%)</option>
                  <option value="5">Level 5 (7%)</option>
                </select>
              </div>
            )}

            <MoneyInput
              id="purchase-price"
              label="Purchase Price"
              value={purchasePrice}
              onChange={setPurchasePrice}
            />
            <MoneyInput
              id="sale-price"
              label="Sale Price"
              value={salePrice}
              onChange={setSalePrice}
            />
            <MoneyInput
              id="shipping-cost"
              label={
                selectedPlatform.buyerPaysShipping
                  ? `Shipping Cost (not charged on ${selectedPlatform.name})`
                  : "Shipping Cost"
              }
              value={shippingCost}
              onChange={setShippingCost}
            />
          </div>

          <button onClick={calculateProfit} className="btn-primary mt-6">
            Calculate Profit
          </button>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-fg">Breakdown</h2>
          {profit !== null && platformFee !== null ? (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">Platform fee</dt>
                <dd className="font-semibold text-fg">
                  {formatCurrency(platformFee)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">You receive</dt>
                <dd className="font-semibold text-fg">
                  {formatCurrency(totalReceived ?? 0)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line/[0.06] pt-3">
                <dt className="font-semibold text-fg">Profit</dt>
                <dd
                  className={`text-2xl font-bold ${
                    profit >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {formatCurrency(profit)}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-fg-muted text-wrap">
              Enter a purchase and sale price, then hit Calculate to see fees
              and profit.
            </p>
          )}
        </div>

        <div className="card p-6 lg:col-span-5">
          <h2 className="font-semibold text-fg">Compare platforms</h2>
          <p className="mt-1 text-sm text-fg-muted text-wrap">
            {sale > 0
              ? "Same price on every platform, using the options you picked on each tab."
              : "Enter a sale price to see where you'd keep the most."}
          </p>
          {sale > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full whitespace-nowrap text-sm tabular-nums">
                <thead className="text-left text-xs text-fg-muted">
                  <tr className="border-b border-line/[0.08]">
                    <th className="py-2 pr-4 font-semibold">Platform</th>
                    <th className="px-4 py-2 text-right font-semibold">Fee</th>
                    <th className="px-4 py-2 text-right font-semibold">
                      You keep
                    </th>
                    <th className="py-2 pl-4 text-right font-semibold">
                      Profit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/[0.06]">
                  {comparison.map(({ platform, fee, payout, profit }) => (
                    <tr key={platform.id}>
                      <td className="py-3 pr-4 font-semibold text-fg">
                        {platform.name}
                        {payout === comparison[0].payout && (
                          <span className="pill ml-2 bg-emerald-500/10 text-emerald-300 ring-emerald-500/20">
                            Best payout
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-fg-muted">
                        {formatCurrency(fee)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-fg">
                        {formatCurrency(payout)}
                      </td>
                      <td
                        className={`py-3 pl-4 text-right font-semibold ${
                          !purchasePrice
                            ? "text-fg-subtle"
                            : profit < 0
                              ? "text-red-400"
                              : "text-emerald-400"
                        }`}
                      >
                        {purchasePrice ? formatCurrency(profit) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MoneyInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-fg-subtle">
          $
        </span>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input pl-7"
        />
      </div>
    </div>
  );
}
