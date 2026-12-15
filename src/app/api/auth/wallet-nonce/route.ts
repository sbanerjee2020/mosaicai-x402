
import { NextResponse } from 'next/server';
import { issueWalletNonce, isWalletAddress } from '@/lib/walletNonce';

export const dynamic = 'force-dynamic';

// Issues a single-use challenge that the wallet must sign (personal_sign)
// before calling /api/auth/wallet-login.
export async function POST(req: Request) {
    try {
        const { walletAddress } = await req.json();
        if (!isWalletAddress(walletAddress)) {
            return NextResponse.json({ error: 'Valid wallet address required' }, { status: 400 });
        }
        const domain = new URL(req.url).host;
        const { nonce, message } = await issueWalletNonce(walletAddress, domain);
        return NextResponse.json({ nonce, message }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        console.error("Wallet Nonce Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
