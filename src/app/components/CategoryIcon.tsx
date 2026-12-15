import type { ProductCategory } from "@/app/types";
import {
  ClothingIcon,
  CollectibleIcon,
  PackageIcon,
  SneakerIcon,
} from "./icons";

const ICONS = {
  Sneaker: {
    Icon: SneakerIcon,
    tint: "text-purple-300 bg-purple-500/10 ring-purple-500/20",
  },
  Clothing: {
    Icon: ClothingIcon,
    tint: "text-sky-300 bg-sky-500/10 ring-sky-500/20",
  },
  Collectible: {
    Icon: CollectibleIcon,
    tint: "text-amber-300 bg-amber-500/10 ring-amber-500/20",
  },
};
const FALLBACK = {
  Icon: PackageIcon,
  tint: "text-fg-muted bg-white/[0.04] ring-line/10",
};

/** Small tinted tile with the icon for a product's category. */
export default function CategoryIcon({
  category,
  size = "md",
}: {
  category?: ProductCategory;
  size?: "sm" | "md";
}) {
  const { Icon, tint } = (category && ICONS[category]) || FALLBACK;
  const box = size === "sm" ? "h-7 w-7 rounded-md" : "h-9 w-9 rounded-lg";
  return (
    <span
      className={`flex shrink-0 items-center justify-center ring-1 ring-inset ${box} ${tint}`}
      title={category ?? "Uncategorized"}
    >
      <Icon
        size={size === "sm" ? 14 : 16}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </span>
  );
}
