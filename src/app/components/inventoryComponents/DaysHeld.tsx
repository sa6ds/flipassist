import type { Product } from "@/app/types";
import { daysHeld, isSold, SLOW_MOVER_DAYS } from "@/app/utils/stats";

/** "42 days" held before selling, or so far. Amber once an item is slow. */
export default function DaysHeld({ product }: { product: Product }) {
  const days = daysHeld(product);
  if (days === null) return <>—</>;
  const slow = !isSold(product) && days >= SLOW_MOVER_DAYS;
  return (
    <span className={slow ? "font-semibold text-amber-300" : ""}>
      {days} {days === 1 ? "day" : "days"}
    </span>
  );
}
