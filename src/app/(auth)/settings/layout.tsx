import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings | flipassist",
  description: "Manage your account settings and preferences.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
