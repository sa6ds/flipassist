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
        <div className="text-purple-400">
          <CreditCardIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="cardType" className="label">
            Card Type
          </label>
          <select
            id="cardType"
            value={cardType}
            onChange={(e) => setCardType(e.target.value)}
            className="input"
          >
            <option value="visa">Visa</option>
            <option value="mastercard">Mastercard</option>
            <option value="amex">American Express</option>
          </select>
        </div>
        <button onClick={generateCards} className="btn-primary">
          Generate Test Cards
        </button>
        {generatedCards.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="font-semibold">Generated Cards:</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(generatedCards.join("\n"))}
                  className="btn-primary btn-sm"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setGeneratedCards([])}
                  className="btn-secondary btn-sm"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full overflow-y-auto rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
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
