"use client";
import Header from "@/app/components/Header";
import { toast } from "react-hot-toast";
import { useState } from "react";
import {
  calculateFee,
  EBAY_CATEGORIES,
  GOAT_LOCATION_FEES,
  PLATFORMS,
} from "./fees";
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

      <div className="mx-8 my-8 grid gap-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-3">
          <div
            role="tablist"
            className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1 sm:grid-cols-5"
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
                      ? "bg-white font-semibold text-slate-900 shadow-sm"
                      : "text-gray-600 hover:text-slate-900"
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
              <h2 className="font-semibold text-slate-900">
                {selectedPlatform.name}
              </h2>
              <p className="text-sm text-gray-500 text-wrap">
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
            {!selectedPlatform.buyerPaysShipping && (
              <MoneyInput
                id="shipping-cost"
                label="Shipping Cost"
                value={shippingCost}
                onChange={setShippingCost}
              />
            )}
          </div>

          <button onClick={calculateProfit} className="btn-primary mt-6">
            Calculate Profit
          </button>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-900">Breakdown</h2>
          {profit !== null && platformFee !== null ? (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Platform fee</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(platformFee)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">You receive</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(totalReceived ?? 0)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-gray-100 pt-3">
                <dt className="font-semibold text-slate-700">Profit</dt>
                <dd
                  className={`text-2xl font-bold ${
                    profit >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatCurrency(profit)}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-500 text-wrap">
              Enter a purchase and sale price, then hit Calculate to see fees
              and profit.
            </p>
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
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-gray-400">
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
