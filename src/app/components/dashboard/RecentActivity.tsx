import { Product } from "@/app/types";
import Image from "next/image";
import StatusPill from "@/app/components/StatusPill";
import sneakerIcon from "@/app/assets/icons/recentActivity/shoe.svg";
import clothingIcon from "@/app/assets/icons/recentActivity/clothing.svg";
import packageIcon from "@/app/assets/icons/recentActivity/product.svg";
import collectibleIcon from "@/app/assets/icons/recentActivity/collectable.svg";

const CATEGORY_ICONS = {
  Sneaker: { src: sneakerIcon, alt: "Shoe Icon" },
  Clothing: { src: clothingIcon, alt: "Shirt Icon" },
  Collectible: { src: collectibleIcon, alt: "Collectible Icon" },
};
const DEFAULT_ICON = { src: packageIcon, alt: "Package Icon" };

interface RecentActivityProps {
  products: Product[];
}

export const RecentActivity = ({ products }: RecentActivityProps) => (
  <div className="card p-5">
    <h2 className="font-semibold text-slate-900">Recent Activity</h2>
    {products.length === 0 ? (
      <p className="mt-4 text-sm text-gray-500 text-wrap">
        Items you add will show up here.
      </p>
    ) : (
      <ul className="mt-3 divide-y divide-gray-100">
        {products.slice(0, 7).map((product) => {
          const icon =
            (product.category && CATEGORY_ICONS[product.category]) ||
            DEFAULT_ICON;
          return (
            <li key={product.id} className="flex items-center gap-3 py-3">
              <div className="shrink-0 rounded-lg bg-gray-50 p-2">
                <Image
                  src={icon.src}
                  alt={icon.alt}
                  className="not-highlightable w-5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500">
                  Added {product.dateAdded}
                </p>
              </div>
              <StatusPill status={product.status} />
            </li>
          );
        })}
      </ul>
    )}
  </div>
);
