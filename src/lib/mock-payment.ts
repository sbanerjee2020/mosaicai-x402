import { NextRequest, NextResponse } from "next/server";

export const X402_HEADER = "Authorization"; // Standard HTTP Auth header, but used with custom scheme
export const X402_SCHEME = "x402";
export const MOCK_TOKEN = "valid-payment-token-123";

/**
 * Checks if the request has a valid x402 payment token.
 * Returns null if valid, or a NextResponse (402) if invalid.
 */
export function checkPayment(req: NextRequest): NextResponse | null {
    const authHeader = req.headers.get(X402_HEADER);

    if (!authHeader || !authHeader.startsWith(`${X402_SCHEME} `)) {
        return create402Response();
    }

    const token = authHeader.split(" ")[1];
    if (token !== MOCK_TOKEN && token !== "FREE_TRIAL") {
        return create402Response("Invalid payment token");
    }

    return null; // Payment valid
}

function create402Response(detail: string = "Payment Required"): NextResponse {
    return new NextResponse(JSON.stringify({ error: detail }), {
        status: 402,
        headers: {
            "WWW-Authenticate": `${X402_SCHEME} realm="PropertyAnalysis", price="100", currency="USD"`,
            "Content-Type": "application/json",
        },
    });
}
