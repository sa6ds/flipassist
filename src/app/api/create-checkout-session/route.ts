import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminAuth, adminDB } from "@/lib/firebase-admin";
import { stripe, ALLOWED_PRICE_IDS } from "@/lib/stripe";

/** The saved customer ID, if Stripe still has that customer. It can be missing
 *  when it was deleted, or was created in Stripe's test mode. */
async function findCustomer(customerId?: string | null) {
  if (!customerId) return null;
  try {
    const customer = await stripe.customers.retrieve(customerId);
    return customer.deleted ? null : customer.id;
  } catch (error) {
    if (
      error instanceof Stripe.errors.StripeError &&
      error.code === "resource_missing"
    ) {
      return null;
    }
    throw error;
  }
}

export async function POST(req: Request) {
  try {
    const { price_id, token } = await req.json();

    if (!ALLOWED_PRICE_IDS.has(price_id)) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }

    const { uid: userId } = await adminAuth.verifyIdToken(token);
    const userRef = adminDB.collection("users").doc(userId);
    const userData = (await userRef.get()).data();

    let customerId = await findCustomer(userData?.stripeCustomerId);

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { firebaseUID: userId },
      });
      customerId = customer.id;
      await userRef.set({ stripeCustomerId: customerId }, { merge: true });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer: customerId,
      line_items: [{ price: price_id, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard?payment_success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/upgrade?canceled=true`,
      metadata: { userId },
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: "Error creating checkout session" },
      { status: 500 },
    );
  }
}
