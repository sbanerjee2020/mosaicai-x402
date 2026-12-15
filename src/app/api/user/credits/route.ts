import { NextRequest, NextResponse } from "next/server";
import { getUser, updateUserCredits } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
    try {
        // Only the logged-in user's own credits; the walletAddress query parameter is ignored.
        const sessionUser: any = await getCurrentUser();
        if (!sessionUser?.userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await getUser(String(sessionUser.userId));

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            credits: user.credits,
            plan: user.plan,
            transactions: user.transactions || [],
            processedPayments: user.processedPayments || []
        }, {
            headers: {
                'Cache-Control': 'no-store, max-age=0'
            }
        });

    } catch (error: any) {
        console.error("Credit Fetch Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const sessionUser: any = await getCurrentUser();
        if (!sessionUser?.userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { amount, plan, paymentId } = await req.json();

        if (amount === undefined) {
            return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
        }

        // Credits always go to the logged-in user, never to an address from the request body.
        // TODO(security): the amount is still trusted from the client. Verify paymentId with the
        // payment provider (Stripe / x402 settlement) server-side before granting credits.
        const walletAddress = String(sessionUser.userId);

        console.log(`Updating credits for ${walletAddress}: +${amount}${paymentId ? ` (Payment: ${paymentId})` : ""}`);

        const user = await updateUserCredits(walletAddress, amount, plan, paymentId);

        if (!user) {
            throw new Error(`Failed to update user credits for ${walletAddress}`);
        }

        console.log(`New balance for ${walletAddress}: ${user.credits}`);

        return NextResponse.json({
            success: true,
            credits: user.credits,
            plan: user.plan
        });

    } catch (error: any) {
        console.error("Credit Update Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
