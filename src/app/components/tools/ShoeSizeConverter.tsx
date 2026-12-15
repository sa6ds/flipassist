"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import StepsIcon from "@/app/assets/icons/tools/StepsIcon";

type SizeCategory = "mens" | "womens";
type SizeType = "US" | "UK" | "EU" | "CM";

interface SizeConversion {
  US: string;
  UK: string;
  EU: string;
  CM: string;
}

const MENS_SIZES: SizeConversion[] = [
  { US: "3.5", UK: "3", EU: "35.5", CM: "21.6" },
  { US: "4", UK: "3.5", EU: "36", CM: "22" },
  { US: "4.5", UK: "4", EU: "36.5", CM: "22.4" },
  { US: "5", UK: "4.5", EU: "37.5", CM: "22.9" },
  { US: "5.5", UK: "5", EU: "38", CM: "23.3" },
  { US: "6", UK: "5.5", EU: "38.5", CM: "23.7" },
  { US: "6.5", UK: "6", EU: "39", CM: "24.1" },
  { US: "7", UK: "6", EU: "40", CM: "24.5" },
  { US: "7.5", UK: "6.5", EU: "40.5", CM: "25" },
  { US: "8", UK: "7", EU: "41", CM: "25.4" },
  { US: "8.5", UK: "7.5", EU: "42", CM: "25.8" },
  { US: "9", UK: "8", EU: "42.5", CM: "26.2" },
  { US: "9.5", UK: "8.5", EU: "43", CM: "26.7" },
  { US: "10", UK: "9", EU: "44", CM: "27.1" },
  { US: "10.5", UK: "9.5", EU: "44.5", CM: "27.5" },
  { US: "11", UK: "10", EU: "45", CM: "27.9" },
  { US: "11.5", UK: "10.5", EU: "45.5", CM: "28.3" },
  { US: "12", UK: "11", EU: "46", CM: "28.8" },
  { US: "12.5", UK: "11.5", EU: "47", CM: "29.2" },
  { US: "13", UK: "12", EU: "47.5", CM: "29.6" },
  { US: "13.5", UK: "12.5", EU: "48", CM: "30" },
  { US: "14", UK: "13", EU: "48.5", CM: "30.5" },
  { US: "15", UK: "14", EU: "49.5", CM: "31.3" },
  { US: "16", UK: "15", EU: "50.5", CM: "32.3" },
  { US: "17", UK: "16", EU: "51.5", CM: "33" },
  { US: "18", UK: "17", EU: "52.5", CM: "33.9" },
];

// Women's US sizes run 1.5 larger than men's; the other systems are the same.
const sizeConversions: Record<SizeCategory, SizeConversion[]> = {
  mens: MENS_SIZES,
  womens: MENS_SIZES.map((size) => ({
    ...size,
    US: (Number(size.US) + 1.5).toString(),
  })),
};

export default function ShoeSizeConverter({ expanded, onToggle }: ToolProps) {
  const [shoeSize, setShoeSize] = useState("");
  const [sizeCategory, setSizeCategory] = useState<SizeCategory>("mens");
  const [sizeType, setSizeType] = useState<SizeType>("US");
  const [convertedSizes, setConvertedSizes] = useState<SizeConversion | null>(
    null,
  );

  const convertShoeSize = () => {
    if (!shoeSize.trim()) {
      toast.error("Please enter a shoe size first");
      return;
    }

    const found = sizeConversions[sizeCategory].find(
      (size) => size[sizeType] === shoeSize,
    );

    if (!found) {
      toast.error("Size not found in conversion table");
      return;
    }

    setConvertedSizes(found);
    toast.success(`Converted ${shoeSize} ${sizeType} size successfully`);
  };
  return (
    <ToolCard
      title="Shoe Size Converter"
      description="Convert shoe sizes between US, UK, EU, and CM"
      icon={
        <div className="text-purple-500">
          <StepsIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="shoeSize"
            className="block text-sm font-medium text-gray-700"
          >
            Shoe Size
          </label>
          <input
            id="shoeSize"
            type="number"
            value={shoeSize}
            onChange={(e) => setShoeSize(e.target.value)}
            placeholder="Enter shoe size"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="sizeCategory"
            className="block text-sm font-medium text-gray-700"
          >
            Category
          </label>
          <select
            id="sizeCategory"
            value={sizeCategory}
            onChange={(e) => setSizeCategory(e.target.value as SizeCategory)}
            className="block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="mens">Men&apos;s</option>
            <option value="womens">Women&apos;s</option>
          </select>
        </div>
        <div className="space-y-2">
          <label
            htmlFor="sizeType"
            className="block text-sm font-medium text-gray-700"
          >
            Size Type
          </label>
          <select
            id="sizeType"
            value={sizeType}
            onChange={(e) => setSizeType(e.target.value as SizeType)}
            className="block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="US">US</option>
            <option value="UK">UK</option>
            <option value="EU">EU</option>
            <option value="CM">CM</option>
          </select>
        </div>
        <button
          onClick={convertShoeSize}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Convert Size
        </button>
        {convertedSizes && (
          <div className="mt-4 grid grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-gray-100 rounded-md">
              <h4 className="font-semibold">US</h4>
              <p className="text-2xl font-bold">{convertedSizes.US}</p>
            </div>
            <div className="p-4 bg-gray-100 rounded-md">
              <h4 className="font-semibold">UK</h4>
              <p className="text-2xl font-bold">{convertedSizes.UK}</p>
            </div>
            <div className="p-4 bg-gray-100 rounded-md">
              <h4 className="font-semibold">EU</h4>
              <p className="text-2xl font-bold">{convertedSizes.EU}</p>
            </div>
            <div className="p-4 bg-gray-100 rounded-md">
              <h4 className="font-semibold">CM</h4>
              <p className="text-2xl font-bold">{convertedSizes.CM}</p>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
