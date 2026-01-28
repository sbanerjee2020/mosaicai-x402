
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const getStripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!, {
    // apiVersion: "2024-06-20",
});

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const paymentIntentId = searchParams.get("payment_intent");

        if (!paymentIntentId) {
            return NextResponse.json({ error: "Payment Intent ID required" }, { status: 400 });
        }

        // Gracefully handle Crypto Hashes - Do not query Stripe
        if (paymentIntentId.startsWith("0x")) {
            return NextResponse.json({
                status: "succeeded", // Assume success if client redirected here with a hash
                metadata: { paymentMode: 'crypto' },
            });
        }

        const stripe = getStripe();
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        return NextResponse.json({
            status: paymentIntent.status,
            metadata: paymentIntent.metadata,
        });
    } catch (error: any) {
        console.error("Stripe Status Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
