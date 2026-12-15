import { Product } from "@/app/types";
import StatusPill from "@/app/components/StatusPill";
import CategoryIcon from "@/app/components/CategoryIcon";

interface RecentActivityProps {
  products: Product[];
}

export const RecentActivity = ({ products }: RecentActivityProps) => (
  <div className="card p-5">
    <h2 className="font-semibold text-fg">Recent Activity</h2>
    {products.length === 0 ? (
      <p className="mt-4 text-sm text-fg-muted text-wrap">
        Items you add will show up here.
      </p>
    ) : (
      <ul className="mt-3 divide-y divide-line/[0.06]">
        {products.slice(0, 7).map((product) => {
          return (
            <li key={product.id} className="flex items-center gap-3 py-3">
              <CategoryIcon category={product.category} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-fg">
                  {product.name}
                </p>
                <p className="text-xs text-fg-muted">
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
