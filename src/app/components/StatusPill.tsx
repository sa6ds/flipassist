import type { ProductStatus } from "@/app/types";

const STYLES: Record<ProductStatus, string> = {
  Sold: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
  Listed: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
  Unlisted: "bg-white/[0.04] text-fg-muted ring-line/10",
};

export default function StatusPill({ status }: { status?: ProductStatus }) {
  if (!status) return null;
  return (
    <span className={`pill ${STYLES[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}
