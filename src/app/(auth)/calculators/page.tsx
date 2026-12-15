"use client";
import Header from "@/app/components/Header";
import { toast } from "react-hot-toast";
import { useState } from "react";
import { calculateFee, GOAT_LOCATION_FEES, PLATFORMS } from "./fees";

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

  return (
    <>
      <Header pageTitle="Calculators" />

      <div className="mx-8 my-8">
        <div className="p-6 bg-white shadow-md rounded-lg">
          <div className="w-full">
            <div className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 p-1.5 bg-gray-100 rounded-lg mb-6">
              {PLATFORMS.map((platform) => (
                <button
                  key={platform.name}
                  onClick={() => setSelectedPlatform(platform)}
                  className={`p-1 rounded-lg transition-all duration-300 ${
                    selectedPlatform.id === platform.id
                      ? "text-gray-900 bg-white font-semibold "
                      : "bg-transparent text-gray-600"
                  }`}
                >
                  {platform.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedPlatform.color}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  className="feather feather-dollar-sign"
                >
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  <h2 className="text-gray-900 font-semibold">
                    {selectedPlatform.name}
                  </h2>
                </h3>
                <p className="text-sm text-wrap text-gray-500">
                  {selectedPlatform.id === "stockx"
                    ? "StockX fees vary by seller level"
                    : selectedPlatform.id === "goat"
                      ? "GOAT fees include location-based charges"
                      : selectedPlatform.id === "ebay"
                        ? "eBay fees depend on category"
                        : selectedPlatform.id === "grailed"
                          ? "Grailed charges a flat fee"
                          : "Platform-specific fees apply"}
                </p>
              </div>
            </div>

            {selectedPlatform.id === "ebay" && (
              <div className="mb-6">
                <label className="block text-sm font-semi text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="Most categories">Most categories</option>
                  <option value="Books & Magazines">Books & Magazines</option>
                  <option value="Movies & TV">Movies & TV</option>
                  <option value="Music">Music</option>
                  <option value="Coins & Paper Money > Bullion">
                    Coins & Paper Money &gt; Bullion
                  </option>
                  <option value="Clothing, Shoes & Accessories > Women > Women's Bags & Handbags">
                    Women&apos;s Bags & Handbags
                  </option>
                  <option value="Jewelry & Watches">Jewelry & Watches</option>
                  <option value="Jewelry & Watches > Watches, Parts & Accessories">
                    Watches, Parts & Accessories
                  </option>
                  <option value="Art > Art NFTs">Art NFTs</option>
                  <option value="Select Collectibles categories">
                    Select Collectibles categories
                  </option>
                  <option value="Select Business & Industrial categories">
                    Select Business & Industrial categories
                  </option>
                  <option value="Musical Instruments & Gear > Guitars & Basses">
                    Guitars & Basses
                  </option>
                  <option value="Select Clothing, Shoes & Accessories categories (Sneaker Fees)">
                    Select Clothing, Shoes & Accessories categories (Sneaker
                    Fees)
                  </option>
                </select>
              </div>
            )}

            {selectedPlatform.id === "goat" && (
              <div className="mb-6">
                <label className="block text-sm font-semi text-gray-700 mb-1">
                  Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  {Object.keys(GOAT_LOCATION_FEES).map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedPlatform.id === "goat" && (
              <div className="mb-6">
                <label className="block text-sm font-semi text-gray-700 mb-1">
                  Seller Rating
                </label>
                <select
                  value={sellerRating}
                  onChange={(e) => setSellerRating(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="90">90 or above (9.5%)</option>
                  <option value="70-89">70-89 (15%)</option>
                  <option value="50-69">50-69 (20%)</option>
                  <option value="below 50">Below 50 (25%)</option>
                </select>
              </div>
            )}

            {selectedPlatform.id === "stockx" && (
              <div className="mb-6">
                <label className="block text-sm font-semi text-gray-700 mb-1">
                  Seller Level
                </label>
                <select
                  value={stockXLevel}
                  onChange={(e) => setStockXLevel(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="1">Level 1 (9%)</option>
                  <option value="2">Level 2 (8.5%)</option>
                  <option value="3">Level 3 (8%)</option>
                  <option value="4">Level 4 (7.5%)</option>
                  <option value="5">Level 5 (7%)</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Purchase Price
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Sale Price
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>
              {!selectedPlatform.buyerPaysShipping && (
                <div>
                  <label className="block text-sm font-semi text-gray-700 mb-1">
                    Shipping Cost
                  </label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  />
                </div>
              )}
            </div>

            <button
              onClick={calculateProfit}
              className="w-36 text-sm w-36 text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
            >
              Calculate Profit
            </button>

            {profit !== null && platformFee !== null && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semi text-gray-600">
                    Platform Fee:
                  </span>
                  <span className="font-semi">${platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm font-semi text-gray-600">
                    Total Received:
                  </span>
                  <span className="font-semi">
                    ${totalReceived?.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm font-semi text-gray-600">
                    Total Profit:
                  </span>
                  <span
                    className={`text-lg font-bold ${
                      profit >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    ${profit.toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
