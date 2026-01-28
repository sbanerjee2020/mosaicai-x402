import { NextResponse } from 'next/server';
import dbConnect, { User } from '@/lib/mongodb';

export async function GET() {
    try {
        await dbConnect();

        // List indexes to see what we have (optional log)
        const indexes = await User.collection.indexes();
        console.log('Current indexes:', indexes);

        try {
            await User.collection.dropIndex('walletAddress_1');
            console.log('Dropped walletAddress_1');
        } catch (e: any) {
            console.log('Error dropping walletAddress_1 (might not exist):', e.message);
        }

        return NextResponse.json({ success: true, message: 'Attempted to drop indexes. Check server logs.' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
