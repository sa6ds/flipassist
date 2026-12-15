import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finances | flipassist",
  description:
    "Track business expenses and see your yearly profit and loss as a reseller.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
