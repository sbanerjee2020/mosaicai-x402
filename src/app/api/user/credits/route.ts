import { NextRequest, NextResponse } from "next/server";
import { getUser, updateUserCredits } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const walletAddress = searchParams.get("walletAddress");

        if (!walletAddress) {
            return NextResponse.json({ error: "Wallet address required" }, { status: 400 });
        }

        const user = await getUser(walletAddress);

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
        const { walletAddress, amount, plan, paymentId } = await req.json();

        if (!walletAddress || amount === undefined) {
            return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
        }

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
