import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminAuth, adminDB } from "@/lib/firebase-admin";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  let userId: string;
  let customerId: string | undefined;

  try {
    const { token } = await req.json();
    ({ uid: userId } = await adminAuth.verifyIdToken(token));
    const userData = (await adminDB.collection("users").doc(userId).get()).data();
    customerId = userData?.stripeCustomerId;
  } catch (error) {
    console.error("Error verifying portal session request:", error);
    return NextResponse.json(
      { error: "Error creating portal session" },
      { status: 500 }
    );
  }

  if (!customerId) {
    return NextResponse.json(
      { error: "No active subscription found" },
      { status: 404 }
    );
  }

  try {
    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted) {
      return NextResponse.json(
        { error: "Customer no longer exists" },
        { status: 404 }
      );
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/settings`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    // The Stripe customer was removed on Stripe's side: clear our stale link to it.
    if (
      error instanceof Stripe.errors.StripeError &&
      error.code === "resource_missing"
    ) {
      await adminDB.collection("users").doc(userId).update({
        stripeCustomerId: null,
        isPro: false,
        subscriptionId: null,
        subscriptionStatus: "canceled",
      });
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
