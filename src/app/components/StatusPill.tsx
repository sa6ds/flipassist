import type { ProductStatus } from "@/app/types";

const STYLES: Record<ProductStatus, string> = {
  Sold: "bg-green-100 text-green-700",
  Listed: "bg-amber-100 text-amber-700",
  Unlisted: "bg-gray-100 text-gray-600",
};

export default function StatusPill({ status }: { status?: ProductStatus }) {
  if (!status) return null;
  return <span className={`pill ${STYLES[status]}`}>{status}</span>;
}
