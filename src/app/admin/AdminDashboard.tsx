
"use client";

import { useState } from "react";
import { UserStats } from "@/lib/admin";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search, ChevronDown, Activity, DollarSign, Users, ExternalLink } from "lucide-react";

export default function AdminDashboard({ initialData }: { initialData: UserStats[] }) {
    const [searchTerm, setSearchTerm] = useState("");
    
    // Stats
    const totalUsers = initialData.length;
    const totalCreditsAvailable = initialData.reduce((acc, user) => acc + (user.credits || 0), 0);
    const totalRevenue = initialData.reduce((acc, user) => acc + (user.totalRevenue || 0), 0);
    const totalActivities = initialData.reduce((acc, user) => acc + (user.activityCount || 0), 0);

    const filteredUsers = initialData.filter(u => 
        (u.walletAddress || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
        (u.plan || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard 
                    label="Active Users" 
                    value={totalUsers.toString()} 
                    icon={<Users className="w-5 h-5 text-lime-400" />} 
                />
                <StatCard 
                    label="Total Credits (Circulating)" 
                    value={totalCreditsAvailable.toString()} 
                    icon={<DollarSign className="w-5 h-5 text-indigo-400" />} 
                />
                 <StatCard 
                    label="Direct Revenue (est)" 
                    value={`$${totalRevenue.toFixed(2)}`} 
                    icon={<DollarSign className="w-5 h-5 text-orange-400" />} 
                />
                <StatCard 
                    label="Total Activities" 
                    value={totalActivities.toString()} 
                    icon={<Activity className="w-5 h-5 text-pink-400" />} 
                />
            </div>

            {/* Table Section */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
                <div className="p-4 border-b border-white/10 flex justify-between items-center gap-4 flex-wrap">
                    <h2 className="text-xl font-bold font-satoshi">User Database</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input 
                            type="text" 
                            placeholder="Search address..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-black/20 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-lime-400/50 w-64 transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Wallet Address</th>
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Plan</th>
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Credits Balance</th>
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Direct Revenue</th>
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Activities</th>
                                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                                        No users found matching "{searchTerm}"
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user, i) => (
                                    <tr key={user.walletAddress || i} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-4 font-mono text-sm text-zinc-300">
                                            {user.walletAddress}
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-white capitalize ${user.plan === 'pro' ? 'border border-lime-400/30 text-lime-400' : ''}`}>
                                                {user.plan}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right font-mono text-indigo-300 font-bold">
                                            {user.credits}
                                        </td>
                                         <td className="p-4 text-right font-mono text-zinc-400">
                                            ${(user.totalRevenue || 0).toFixed(2)}
                                        </td>
                                        <td className="p-4 text-right font-mono text-zinc-400">
                                            {user.activityCount}
                                        </td>
                                        <td className="p-4">
                                            <Link 
                                                href={`/admin/users/${user.walletAddress}`} 
                                                className="inline-flex items-center gap-1 text-xs font-medium text-lime-400 hover:text-lime-300 hover:underline"
                                            >
                                                View <ExternalLink className="w-3 h-3" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm"
        >
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</span>
                {icon}
            </div>
            <div className="text-2xl font-bold font-satoshi text-white">{value}</div>
        </motion.div>
    )
}
