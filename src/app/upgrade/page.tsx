"use client";
import { Check, X } from "lucide-react";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { useState } from "react";
import { User } from "firebase/auth";
import { getStripe } from "@/app/utils/stripe";
import { useUserData } from "@/app/hooks/useUserData";
import { signInWithGoogle } from "@/lib/auth";
import toast from "react-hot-toast";
import { sendGAEvent } from "@next/third-parties/google";

type BillingPeriod = "monthly" | "yearly";

const MONTHLY_PRICE = 9.99;
const YEARLY_PRICE = 99.99;
const MONTHLY_TOTAL = MONTHLY_PRICE * 12;
const YEARLY_SAVINGS = Math.round((MONTHLY_TOTAL - YEARLY_PRICE) * 100) / 100;
const YEARLY_MONTHLY_PRICE = (YEARLY_PRICE / 12).toFixed(2);

const STRIPE_PRICE_IDS = {
  monthly: process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID!,
  yearly: process.env.NEXT_PUBLIC_STRIPE_YEARLY_PRICE_ID!,
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "For casual resellers",
    features: [
      "Intuitive dashboard",
      "Profit tracking",
      "Basic metrics",
      "Profit calculator",
      "Reselling tools",
      "Up to 15 inventory items",
    ],
    limitations: [
      "No inventory export/import",
      "No access to monitors",
      "Standard support only",
    ],
  },
  {
    name: "Pro",
    price: "$9.99/month",
    description: "For serious resellers",
    features: [
      "Everything in Free, plus:",
      "Unlimited inventory items",
      "Inventory export/import",
      "Access to monitors page",
      "Priority support & feature requests",
    ],
  },
];

const PricingToggle = ({
  billingPeriod,
  setBillingPeriod,
}: {
  billingPeriod: BillingPeriod;
  setBillingPeriod: (period: BillingPeriod) => void;
}) => {
  return (
    <div className="flex items-center justify-start space-x-3 mb-8">
      <span
        className={`text-sm font-medium ${
          billingPeriod === "monthly" ? "text-fg" : "text-fg-muted"
        }`}
      >
        Monthly
      </span>
      <button
        onClick={() =>
          setBillingPeriod(billingPeriod === "monthly" ? "yearly" : "monthly")
        }
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-bg ${
          billingPeriod === "yearly" ? "bg-purple-500" : "bg-white/10"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            billingPeriod === "yearly" ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
      <span
        className={`text-sm font-medium ${
          billingPeriod === "yearly" ? "text-fg" : "text-fg-muted"
        }`}
      >
        Yearly
      </span>
    </div>
  );
};

export default function UpgradePage() {
  const { user, isPro, loading: userLoading } = useUserData();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const isLoading = userLoading || isCheckingOut;
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  const getTierPrice = (tierName: string) => {
    if (tierName === "Free") return "$0";

    if (billingPeriod === "monthly") {
      return (
        <div className="flex flex-col items-start">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">${MONTHLY_PRICE}</span>
            <span className="text-lg text-fg-muted">/month</span>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-start">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">${YEARLY_MONTHLY_PRICE}</span>
          <span className="text-lg text-fg-muted">/month</span>
        </div>
        <div className="flex flex-col items-start mt-2">
          <span className="text-sm text-fg-muted">billed annually at</span>
          <div className="flex items-center gap-2">
            <span className="text-base line-through text-fg-subtle">
              ${MONTHLY_TOTAL}
            </span>
            <span className="text-lg font-semibold text-purple-300">
              ${YEARLY_PRICE}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const handleUpgrade = async (user: User) => {
    try {
      setIsCheckingOut(true);

      sendGAEvent({
        event: "upgrade_attempt",
        category: "conversion",
        action: "checkout_initiated",
        label: billingPeriod,
      });

      const token = await user.getIdToken();
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price_id: STRIPE_PRICE_IDS[billingPeriod],
          billing_period: billingPeriod,
          token,
        }),
      });

      const { sessionId, error } = await response.json();

      if (error) {
        sendGAEvent({
          event: "upgrade_error",
          category: "error",
          action: "checkout_failed",
          label: error,
        });
        toast.error("Failed to create checkout session");
        return;
      }

      const stripe = await getStripe();
      if (!stripe) {
        sendGAEvent({
          event: "upgrade_error",
          category: "error",
          action: "stripe_load_failed",
          label: billingPeriod,
        });
        toast.error("Something went wrong");
        return;
      }

      sendGAEvent({
        event: "checkout_redirect",
        category: "conversion",
        action: "redirect_to_stripe",
        label: billingPeriod,
      });

      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (stripeError) {
        sendGAEvent({
          event: "upgrade_error",
          category: "error",
          action: "stripe_redirect_failed",
          label: stripeError.message || "Unknown error",
        });
        toast.error(stripeError.message || "Payment failed");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Something went wrong");
      sendGAEvent({
        event: "upgrade_error",
        category: "error",
        action: "unexpected_error",
        label: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleUpgradeClick = async () => {
    if (user) return handleUpgrade(user);

    try {
      const { user: signedInUser } = await signInWithGoogle();
      await handleUpgrade(signedInUser);
    } catch (error) {
      console.error("Error signing in:", error);
      toast.error("Failed to sign in");
    }
  };

  const getButtonText = (tierName: string) => {
    if (isLoading) return "Loading...";
    if (!user) return "Sign in to Upgrade";

    if (tierName === "Pro") {
      return isPro ? "Current Plan" : "Upgrade Now";
    }
    return isPro ? "Free Tier" : "Current Plan";
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-glow" />
      <div className="relative flex flex-1 flex-col">
        <Navbar />
        <div className="flex flex-col items-center justify-center px-5 py-16">
          <div className="max-w-4xl w-full text-center mb-8">
            <h1 className="text-gradient mb-4 text-4xl font-bold tracking-[-0.03em] md:text-5xl">
              Upgrade Your Reselling Experience
            </h1>
            <p className="text-lg text-fg-muted">
              Take your flipping game to the next level with flipassist Pro
            </p>
          </div>

          <PricingToggle
            billingPeriod={billingPeriod}
            setBillingPeriod={setBillingPeriod}
          />

          <div className="mb-8 grid w-full max-w-4xl gap-4 md:grid-cols-2">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative overflow-hidden rounded-xl ${
                  tier.name === "Pro"
                    ? "border border-purple-500/40 bg-gradient-to-b from-purple-500/[0.12] to-surface shadow-[0_30px_80px_-30px_rgb(147_51_234/0.6)]"
                    : "card"
                }`}
              >
                {tier.name === "Pro" && billingPeriod === "yearly" && (
                  <div className="absolute top-4 right-4">
                    <div className="pill bg-purple-500/15 text-purple-200 ring-purple-400/30">
                      <span>Best value</span>
                    </div>
                  </div>
                )}
                <div className="p-8">
                  <h2 className="mb-1 font-semibold text-fg">{tier.name}</h2>
                  <p className="text-fg-muted mb-4">{tier.description}</p>
                  <div className="text-3xl font-bold text-fg mb-6">
                    {getTierPrice(tier.name)}
                  </div>
                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center">
                        <Check
                          size={16}
                          className="mr-3 shrink-0 text-purple-300"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {tier.limitations?.map((limitation) => (
                      <li
                        key={limitation}
                        className="flex items-center text-fg-muted"
                      >
                        <X size={16} className="mr-3 shrink-0 text-fg-subtle" />
                        <span>{limitation}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`h-10 w-full ${
                      tier.name === "Pro" ? "btn-primary" : "btn-secondary"
                    }`}
                    disabled={isLoading || (tier.name === "Pro" && isPro)}
                    onClick={
                      tier.name === "Pro" ? handleUpgradeClick : undefined
                    }
                  >
                    {getButtonText(tier.name)}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {isPro && (
            <div className="text-center mb-8">
              <p className="text-sm text-fg-muted">
                Want to cancel your subscription? Visit your{" "}
                <a
                  href="/settings"
                  className="text-purple-400 hover:text-purple-300 underline"
                >
                  settings page
                </a>
              </p>
            </div>
          )}
        </div>
        <div className="mt-auto border-t border-line/[0.06]">
          <Footer />
        </div>
      </div>
    </div>
  );
}
