"use client";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";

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
        <div className="text-purple-400">
          <MapPin size={18} strokeWidth={1.75} />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="address" className="label">
            Original Address
          </label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your address"
            className="input"
          />
        </div>
        <button onClick={generateJiggedAddresses} className="btn-primary">
          Generate Jigged Addresses
        </button>
        {jiggedAddresses.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="font-semibold">Jigged Addresses:</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(jiggedAddresses.join("\n"))}
                  className="btn-primary btn-sm"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setJiggedAddresses([])}
                  className="btn-secondary btn-sm"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full overflow-y-auto rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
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
