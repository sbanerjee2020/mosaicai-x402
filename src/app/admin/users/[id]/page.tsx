
import { getUserDetailedStats } from "@/lib/admin";
import UserDetail from "./UserDetail";

export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const walletAddress = decodeURIComponent(id);
    const data = await getUserDetailedStats(walletAddress);

    if (!data) {
        return (
            <div className="p-10 text-center text-zinc-500">
                User not found.
            </div>
        );
    }

    return <UserDetail user={data.user} activities={data.activities} />;
}
