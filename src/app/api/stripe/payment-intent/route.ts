
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

// Initialize Stripe with Secret Key (Server-Side)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    // apiVersion: "2024-06-20", // Let it default to avoid typing issues with older types
});

export async function POST(req: NextRequest) {
    try {
        const { amount, currency = "usd", metadata } = await req.json();

        // Validate Amount (Stripe expects integer cents)
        const amountInCents = Math.round(parseFloat(amount) * 100);

        if (amountInCents < 50) { // Minimum stripe amount ~$0.50
            return NextResponse.json({ error: "Amount too small" }, { status: 400 });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amountInCents,
            currency: currency,
            automatic_payment_methods: { enabled: true },
            metadata: metadata || {},
        });

        return NextResponse.json({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (error: any) {
        console.error("Stripe Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
