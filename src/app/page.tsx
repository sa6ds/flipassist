"use client";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { useUserData } from "./hooks/useUserData";
import { signInWithGoogle as googleSignIn } from "@/lib/auth";

const features = [
  {
    title: "Dashboard Analytics",
    description: "Track your performance with detailed analytics and insights",
    icon: (
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    title: "Inventory Management",
    description:
      "Keep track of all your items with our powerful inventory system",
    icon: (
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
        />
      </svg>
    ),
  },
  {
    title: "Fee Calculators",
    description: "Calculate profits instantly across multiple platforms",
    icon: (
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    title: "Reselling Tools",
    description: "Access essential tools to streamline your workflow",
    icon: (
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
];

const CheckIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 13l4 4L19 7"
    />
  </svg>
);

export default function Home() {
  const router = useRouter();

  const { user, isPro: userIsPro } = useUserData();
  const [isYearly, setIsYearly] = useState(false);

  const signInWithGoogle = async () => {
    try {
      // Send GA event for sign-up attempt
      sendGAEvent({
        event: "user_sign_up",
        category: "engagement",
        action: "sign_up_attempt",
        label: "google_auth",
      });

      const { isNewUser } = await googleSignIn();

      if (isNewUser) {
        // Send GA event for successful sign-up
        sendGAEvent({
          event: "user_sign_up_complete",
          category: "conversion",
          action: "sign_up_success",
          label: "new_user",
        });
      } else {
        // Send GA event for returning user login
        sendGAEvent({
          event: "user_login",
          category: "engagement",
          action: "login_success",
          label: "returning_user",
        });
      }

      router.push("/inventory");
    } catch (error) {
      console.error(error);
      sendGAEvent({
        event: "user_sign_up_error",
        category: "error",
        action: "sign_up_failed",
        label: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  // Helper function for pricing button action
  const handlePricingAction = async (tier: "free" | "pro") => {
    if (!user) {
      sendGAEvent({
        event: "upgrade_view",
        category: "engagement",
        action: "pricing_view_unauthorized",
        label: tier,
      });

      await signInWithGoogle();
      router.push("/inventory");
    } else {
      if (tier === "pro" && !userIsPro) {
        sendGAEvent({
          event: "upgrade_view",
          category: "engagement",
          action: "pricing_view_authorized",
          label: `${tier}_from_main`,
        });

        router.push("/upgrade");
      } else {
        router.push("/inventory");
      }
    }
  };

  const heroCta = () => {
    if (user) {
      router.push("/dashboard");
      return;
    }
    window.gtag?.("event", "sign_up_attempt", {
      event_category: "engagement",
      event_label: "hero_section",
    });
    signInWithGoogle();
  };

  const freeFeatures = [
    "Intuitive dashboard",
    "Profit tracking",
    "Basic metrics",
    "Profit calculator",
    "Reselling tools",
    "Up to 15 inventory items",
  ];
  const proFeatures = [
    "Everything in Free",
    "Unlimited inventory items",
    "Inventory import & export",
    "Access to monitors",
    "Priority support & feature requests",
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-glow" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-dots mask-fade-b" />

      <Navbar />

      <main className="relative">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-20 text-center sm:pt-28">
          <Link
            href="#features"
            className="animate-fade-in mx-auto inline-flex items-center gap-2 rounded-full border border-line/10 bg-white/[0.03] py-1 pl-1 pr-3 text-xs text-fg-muted transition-colors hover:border-line/20 hover:text-fg"
          >
            <span className="rounded-full bg-purple-500/15 px-2 py-0.5 font-semibold text-purple-300">
              New
            </span>
            Monitors, tools and fee calculators in one place
            <span aria-hidden="true">→</span>
          </Link>

          <h1 className="animate-fade-in text-gradient mx-auto mt-8 max-w-4xl text-5xl font-bold leading-[1.05] tracking-[-0.04em] [animation-delay:60ms] sm:text-6xl lg:text-7xl">
            The operating system for{" "}
            <span className="text-gradient-brand">modern resellers</span>
          </h1>
          <p className="animate-fade-in mx-auto mt-6 max-w-xl text-base text-fg-muted [animation-delay:120ms] sm:text-lg">
            Track inventory, know your real profit after fees, and run your
            flips from one fast, focused workspace.
          </p>

          <div className="animate-fade-in mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:180ms] sm:flex-row">
            <button onClick={heroCta} className="btn-primary h-11 px-5 text-sm">
              {user
                ? `Continue as ${user.displayName?.split(" ")[0] ?? "you"}`
                : "Start for free"}
              <span aria-hidden="true">→</span>
            </button>
            <Link href="#pricing" className="btn-secondary h-11 px-5 text-sm">
              See pricing
            </Link>
          </div>
          <p className="animate-fade-in mt-4 text-xs text-fg-subtle [animation-delay:220ms]">
            No credit card required
          </p>
        </section>

        {/* Product frame */}
        <section className="relative mx-auto max-w-6xl px-5">
          <div className="pointer-events-none absolute inset-x-20 -top-10 h-40 rounded-full bg-purple-600/30 blur-[100px]" />
          <div className="relative rounded-2xl border border-line/10 bg-white/[0.02] p-2 shadow-[0_40px_120px_-40px_rgb(147_51_234/0.5)]">
            <div className="flex items-center gap-1.5 px-3 pb-2 pt-1">
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            </div>
            <div className="aspect-video overflow-hidden rounded-xl border border-line/[0.08] bg-surface">
              <video
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
              >
                <source src="/assets/landing/demo.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-32"
        >
          <p className="eyebrow">Features</p>
          <h2 className="text-gradient mt-3 max-w-2xl text-4xl font-bold tracking-[-0.03em] sm:text-5xl">
            Everything you need to flip with confidence
          </h2>
          <p className="mt-4 max-w-xl text-fg-muted">
            Built for sneakers, streetwear and collectibles. Designed to stay
            out of your way.
          </p>

          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line/[0.08] bg-line/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group relative bg-bg p-7 transition-colors hover:bg-surface"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line/10 bg-white/[0.03] text-purple-300 transition-colors group-hover:border-purple-500/40 group-hover:bg-purple-500/10">
                  {feature.icon}
                </div>
                <h3 className="mt-6 font-semibold text-fg">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-32"
        >
          <div className="text-center">
            <p className="eyebrow">Pricing</p>
            <h2 className="text-gradient mt-3 text-4xl font-bold tracking-[-0.03em] sm:text-5xl">
              Simple pricing. Start free.
            </h2>
            <p className="mt-4 text-fg-muted">
              Upgrade when your inventory outgrows the free plan.
            </p>

            <div className="mt-8 inline-flex rounded-lg border border-line/10 bg-white/[0.03] p-1 text-[13px]">
              {(["Monthly", "Yearly"] as const).map((period) => {
                const active = (period === "Yearly") === isYearly;
                return (
                  <button
                    key={period}
                    onClick={() => setIsYearly(period === "Yearly")}
                    className={`rounded-md px-4 py-1.5 font-semibold transition-colors ${
                      active
                        ? "bg-white/10 text-fg"
                        : "text-fg-subtle hover:text-fg"
                    }`}
                  >
                    {period}
                    {period === "Yearly" && (
                      <span className="ml-1.5 text-purple-300">−17%</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
            {/* Free */}
            <div className="card flex flex-col p-8">
              <h3 className="font-semibold text-fg">Free</h3>
              <p className="mt-1 text-sm text-fg-muted">For casual resellers</p>
              <p className="mt-6 text-4xl font-bold tracking-tight">
                $0
                <span className="ml-1 text-sm font-medium text-fg-subtle">
                  /month
                </span>
              </p>
              <ul className="mt-8 flex-1 space-y-3 text-sm text-fg-muted">
                {freeFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckIcon className="h-4 w-4 shrink-0 text-fg-subtle" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                onClick={() =>
                  userIsPro
                    ? router.push("/settings")
                    : handlePricingAction("free")
                }
                className="btn-secondary mt-8 h-10 w-full"
              >
                {!user
                  ? "Get started"
                  : userIsPro
                    ? "Manage membership"
                    : "Current plan"}
              </button>
            </div>

            {/* Pro */}
            <div className="relative flex flex-col overflow-hidden rounded-xl border border-purple-500/40 bg-gradient-to-b from-purple-500/[0.12] to-surface p-8 shadow-[0_30px_80px_-30px_rgb(147_51_234/0.6)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/70 to-transparent" />
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-fg">Pro</h3>
                <span className="pill bg-purple-500/15 text-purple-200 ring-purple-400/30">
                  {isYearly ? "Best value" : "Popular"}
                </span>
              </div>
              <p className="mt-1 text-sm text-fg-muted">
                For serious resellers
              </p>
              <p className="mt-6 text-4xl font-bold tracking-tight">
                {isYearly ? "$8.33" : "$9.99"}
                <span className="ml-1 text-sm font-medium text-fg-subtle">
                  /month
                </span>
              </p>
              <p className="mt-1 h-4 text-xs text-fg-subtle">
                {isYearly && (
                  <>
                    Billed $99.99 yearly{" "}
                    <span className="line-through">$119.88</span>
                  </>
                )}
              </p>
              <ul className="mt-8 flex-1 space-y-3 text-sm text-fg">
                {proFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckIcon className="h-4 w-4 shrink-0 text-purple-300" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handlePricingAction("pro")}
                className="btn-primary mt-8 h-10 w-full"
              >
                {!user
                  ? "Get started"
                  : userIsPro
                    ? "Current plan"
                    : "Upgrade to Pro"}
              </button>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="relative overflow-hidden rounded-2xl border border-line/[0.08] bg-surface px-8 py-16 text-center">
            <div className="pointer-events-none absolute inset-0 bg-glow" />
            <h2 className="text-gradient relative text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Flip smarter, starting today.
            </h2>
            <p className="relative mt-3 text-fg-muted">
              Set up in under a minute with your Google account.
            </p>
            <button
              onClick={heroCta}
              className="btn-primary relative mt-8 h-11 px-5 text-sm"
            >
              {user ? "Open dashboard" : "Start for free"}
              <span aria-hidden="true">→</span>
            </button>
            <div className="relative mt-10 flex justify-center opacity-80 transition-opacity hover:opacity-100">
              <a
                href="https://www.producthunt.com/posts/flipassist-app?embed=true&utm_source=badge-featured&utm_medium=badge&utm_souce=badge-flipassist&#0045;app"
                target="_blank"
                rel="noopener noreferrer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=879005&theme=dark&t=1739691732156"
                  alt="flipassist on Product Hunt"
                  width="250"
                  height="54"
                />
              </a>
            </div>
          </div>
        </section>
      </main>

      <div className="border-t border-line/[0.06]">
        <Footer />
      </div>
    </div>
  );
}
