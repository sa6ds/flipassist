"use client";
import { useState } from "react";
import Header from "@/app/components/Header";
import AddressJigger from "@/app/components/tools/AddressJigger";
import GmailDotTrick from "@/app/components/tools/GmailDotTrick";
import ProxyDelayCalculator from "@/app/components/tools/ProxyDelayCalculator";
import ShoeSizeConverter from "@/app/components/tools/ShoeSizeConverter";
import ProfileGenerator from "@/app/components/tools/ProfileGenerator";
import CardGenerator from "@/app/components/tools/CardGenerator";
import LinkShortener from "@/app/components/tools/LinkShortener";

const TOOLS = [
  { id: "address-jigger", Component: AddressJigger },
  { id: "gmail-dot-trick", Component: GmailDotTrick },
  { id: "proxy-delay", Component: ProxyDelayCalculator },
  { id: "shoe-size", Component: ShoeSizeConverter },
  { id: "profile-generator", Component: ProfileGenerator },
  { id: "card-generator", Component: CardGenerator },
  { id: "link-shortener", Component: LinkShortener },
];

export default function ToolsPage() {
  const [expandedTool, setExpandedTool] = useState<string | null>(null);

  return (
    <>
      <Header
        pageTitle="Tools"
        description="Utilities for checkout prep, sizing and sharing links."
      />
      <div className="mx-5 sm:mx-8 my-8">
        <div className="space-y-3">
          {TOOLS.map(({ id, Component }) => (
            <Component
              key={id}
              expanded={expandedTool === id}
              onToggle={() => setExpandedTool(expandedTool === id ? null : id)}
            />
          ))}
        </div>
      </div>
    </>
  );
}
