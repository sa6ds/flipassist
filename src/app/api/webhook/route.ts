import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { FieldValue } from "firebase-admin/firestore";
import { adminDB } from "@/lib/firebase-admin";
import { stripe } from "@/lib/stripe";

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No stripe signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Webhook Error: ${message}` },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        if (!userId) {
          return NextResponse.json(
            { error: "No userId provided" },
            { status: 400 }
          );
        }

        await adminDB
          .collection("users")
          .doc(userId)
          .set(
            {
              isPro: true,
              subscriptionId: session.subscription as string,
              subscriptionStatus: "active",
              stripeCustomerId: session.customer as string,
              downgradeDate: FieldValue.delete(),
            },
            { merge: true }
          );
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customer = (await stripe.customers.retrieve(
          subscription.customer as string
        )) as Stripe.Customer;
        const firebaseUID = customer.metadata.firebaseUID;

        if (!firebaseUID) {
          return NextResponse.json(
            { error: "No firebaseUID found" },
            { status: 400 }
          );
        }

        await adminDB.collection("users").doc(firebaseUID).update({
          isPro: false,
          subscriptionId: null,
          subscriptionStatus: "canceled",
          // Starts the 3-day grace period before inventory is trimmed to the free limit.
          downgradeDate: new Date().toISOString(),
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler failed:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
