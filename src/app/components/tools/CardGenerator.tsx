"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";
import CreditCardIcon from "@/app/assets/icons/tools/CreditCardIcon";

export default function CardGenerator({ expanded, onToggle }: ToolProps) {
  const { copy: copyToClipboard, label: copyLabel } = useCopyToClipboard();
  const [cardType, setCardType] = useState<string>("visa");
  const [generatedCards, setGeneratedCards] = useState<string[]>([]);

  const generateCards = () => {
    const cards: string[] = [];
    const currentYear = new Date().getFullYear();

    for (let i = 0; i < 5; i++) {
      let prefix = "4"; // Visa
      let length = 16;

      if (cardType === "mastercard") {
        prefix = "51";
        length = 16;
      } else if (cardType === "amex") {
        prefix = "34";
        length = 15;
      }

      let number = prefix;
      for (let j = number.length; j < length; j++) {
        number += Math.floor(Math.random() * 10);
      }

      // Luhn algorithm check digit
      let sum = 0;
      let isEven = false;
      for (let j = number.length - 1; j >= 0; j--) {
        let digit = parseInt(number[j]);
        if (isEven) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }
        sum += digit;
        isEven = !isEven;
      }
      if (sum % 10 !== 0) {
        number = number.slice(0, -1) + ((10 - (sum % 10)) % 10).toString();
      }

      const month = (Math.floor(Math.random() * 12) + 1)
        .toString()
        .padStart(2, "0");
      const year = (currentYear + Math.floor(Math.random() * 5))
        .toString()
        .slice(-2);
      const cvv = Math.floor(Math.random() * 900 + 100).toString();

      cards.push(`${number}|${month}|${year}|${cvv}`);
    }

    setGeneratedCards(cards);
    toast.success("Generated test cards");
  };
  return (
    <ToolCard
      title="Credit Card Generator"
      description="Generate test credit card numbers"
      icon={
        <div className="text-purple-500">
          <CreditCardIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="cardType"
            className="block text-sm font-medium text-gray-700"
          >
            Card Type
          </label>
          <select
            id="cardType"
            value={cardType}
            onChange={(e) => setCardType(e.target.value)}
            className="block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="visa">Visa</option>
            <option value="mastercard">Mastercard</option>
            <option value="amex">American Express</option>
          </select>
        </div>
        <button
          onClick={generateCards}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Generate Test Cards
        </button>
        {generatedCards.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold">Generated Cards:</h4>
              <div className="space-x-2">
                <button
                  onClick={() => copyToClipboard(generatedCards.join("\n"))}
                  className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setGeneratedCards([])}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full rounded-md border p-4 overflow-y-auto">
              <div className="space-y-2">
                {generatedCards.map((card, index) => (
                  <p key={index} className="text-sm font-mono">
                    {card}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
