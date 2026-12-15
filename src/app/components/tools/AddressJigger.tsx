"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";
import MapPinIcon from "@/app/assets/icons/tools/MapPinIcon";

export default function AddressJigger({ expanded, onToggle }: ToolProps) {
  const { copy: copyToClipboard, label: copyLabel } = useCopyToClipboard();
  const [address, setAddress] = useState("");
  const [jiggedAddresses, setJiggedAddresses] = useState<string[]>([]);

  const generateJiggedAddresses = () => {
    if (!address.trim()) {
      toast.error("Please enter an address");
      return;
    }

    const prefixes = [
      "GAPQ",
      "NVZW",
      "IVUZ",
      "RGEA",
      "FUBW",
      "COUJ",
      "ROSI",
      "XPKF",
      "PPKQ",
      "MBYM",
    ];
    const suffixes = ["Room", "Apartment", "Unit", "Suite", "Apt", "Flat"];
    const floors = [
      "1st Floor",
      "2nd Floor",
      "3rd Floor",
      "Ground Floor",
      "Upper Level",
      "Lower Level",
    ];

    const jiggedAddrs = [
      ...prefixes.map((prefix) => `${prefix} ${address}`),
      ...suffixes.map(
        (suffix) =>
          `${address} ${suffix} ${Math.floor(Math.random() * 100) + 1}`,
      ),
      ...floors.map((floor) => `${address} ${floor}`),
    ];

    setJiggedAddresses(jiggedAddrs);
  };
  return (
    <ToolCard
      title="Alternative Address Jigger"
      description="Generate variations of an address for multiple orders"
      icon={
        <div className="text-purple-500">
          <MapPinIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700"
          >
            Original Address
          </label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your address"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <button
          onClick={generateJiggedAddresses}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Generate Jigged Addresses
        </button>
        {jiggedAddresses.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold">Jigged Addresses:</h4>
              <div className="space-x-2">
                <button
                  onClick={() => copyToClipboard(jiggedAddresses.join("\n"))}
                  className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setJiggedAddresses([])}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full rounded-md border p-4 overflow-y-auto">
              <div className="space-y-2">
                {jiggedAddresses.map((addr, index) => (
                  <div key={index} className="flex items-center">
                    <p className="text-sm">{addr}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
