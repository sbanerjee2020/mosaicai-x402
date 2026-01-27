
import { getAllUsersStats } from "@/lib/admin";
import AdminDashboard from "./AdminDashboard";

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
    // 1. Fetch data on the server
    const stats = await getAllUsersStats();

    // 2. Pass to Client Component
    return <AdminDashboard initialData={stats} />;
}
