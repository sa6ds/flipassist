import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Upgrade | flipassist",
  description:
    "Upgrade to flipassist Pro for unlimited inventory, import/export and monitors.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
