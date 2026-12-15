import Stripe from "stripe";

// Server-only. Never import this from a client component.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-01-27.acacia",
});

/** Price IDs a checkout session is allowed to be created for. */
export const ALLOWED_PRICE_IDS = new Set(
  [
    process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID,
    process.env.NEXT_PUBLIC_STRIPE_YEARLY_PRICE_ID,
  ].filter(Boolean) as string[]
);
