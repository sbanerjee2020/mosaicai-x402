import { NextResponse } from "next/server";
import { clearRecords, getUser, updateUserCredits } from "@/lib/db";
import { headers } from "next/headers";
import { getAdminUser } from '@/lib/auth';

export async function POST() {
    const admin = await getAdminUser();
    if (!admin) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    try {
        const headersList = await headers();
        const address = headersList.get("x-wallet-address");

        // Clear all tasks and projects
        await clearRecords();

        // Reset the requesting user's credits if address provided
        if (address) {
            // Reset to default 2 credits
            // We do this by calculating difference or just resetting file logic if possible.
            // Since we can't easily "reset" just one user in the JSON without reading/writing,
            // and the requirement implies a full "Demo Reset", let's clear the USERS file too?
            // "Clear all recent activities" -> Tasks.
            // "And its paid amount" -> Credits / History.

            // Actually, clearRecords handles Microsites and Projects. 
            // Let's manually reset the user by effectively updating them to default.

            // Ideally we'd have a clearUsers() but let's stick to what we have in db.ts or extend it.
            // Checking db.ts... clearRecords clears db.json and projects.json.
            // It does NOT clear users.json.

            // Let's implement a 'resetUser' or just nuke the users file if that's the "Demo Reset" intent.
            // Given the user wants to "clear recent activities and PAID AMOUNT", resetting the user balance is key.
            // Let's try to reset this specific user.

            // We don't have a direct "setCredits" method, only update.
            // But we can read the user, see they have X credits, and subtract X-2.

            const user = await getUser(address);
            if (!user) {
                // If specific user requested but not found, maybe just ignore or return error?
                // Since this is admin reset, better to notify? 
                // But the original code just proceeded. 
                // Let's just return success=true or similar to be safe, or error.
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }
            const current = user.credits;
            const target = 2; // Starter
            await updateUserCredits(address, target - current, 'starter');
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to reset" }, { status: 500 });
    }
}
