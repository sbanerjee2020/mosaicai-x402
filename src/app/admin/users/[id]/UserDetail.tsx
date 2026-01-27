
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Clock,  CreditCard, ExternalLink, FileText, Zap } from "lucide-react";

interface UserDetailProps {
    user: any;
    activities: any[];
}

export default function UserDetail({ user, activities }: UserDetailProps) {
    const getTypeLabel = (act: any): string => {
        if (!act.payment) return "Free / Unknown";
        if (act.payment.txHash?.startsWith("pi_")) return "Stripe (Card)";
        if (act.payment.txHash?.startsWith("0x")) return "Crypto (ETH)";
        return "System";
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return "-";
        return new Date(dateStr).toISOString().split('T')[0];
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             {/* Header */}
             <div className="flex items-center gap-4">
                <Link 
                    href="/admin" 
                    className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold font-satoshi flex items-center gap-2">
                        User Details
                        <span className="px-2 py-0.5 rounded text-xs bg-white/10 border border-white/10 text-zinc-400 font-mono font-medium">
                            {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                        </span>
                    </h1>
                 </div>
             </div>

             {/* User Stats Grid */}
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">Wallet Address</div>
                    <div className="font-mono text-sm break-all text-white/90">{user.walletAddress}</div>
                </div>
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">Current Plan</div>
                    <div className="text-2xl font-bold capitalize text-lime-400">{user.plan}</div>
                </div>
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">Credits Balance</div>
                    <div className="text-2xl font-bold text-indigo-400 flex items-center gap-2">
                        <Zap className="w-5 h-5 fill-indigo-400" />
                        {user.credits}
                    </div>
                </div>
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">Direct Revenue</div>
                    <div className="text-2xl font-bold text-green-400 flex items-center gap-2">
                        ${(user.totalRevenue || 0).toFixed(2)}
                    </div>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Activities / Payments */}
                {/* We prioritize Activities because they are the main revenue source typically in this model */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden col-span-2">
                    <div className="p-4 border-b border-white/10 bg-white/5">
                         <h3 className="font-bold flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-400" />
                            Activity & Payment Log
                        </h3>
                    </div>
                    <div className="max-h-[500px] overflow-y-auto p-0">
                         {activities.length === 0 ? (
                             <div className="p-8 text-center text-zinc-500 text-sm">No activities found</div>
                         ) : (
                            <table className="w-full text-left text-sm">
                                 <thead className="sticky top-0 bg-zinc-900 border-b border-white/10 z-10">
                                     <tr>
                                         <th className="p-3 text-zinc-500 font-medium">Date</th>
                                         <th className="p-3 text-zinc-500 font-medium">Task / Service</th>
                                         <th className="p-3 text-zinc-500 font-medium">Payment Method</th>
                                          <th className="p-3 text-right text-zinc-500 font-medium">Amount</th>
                                         <th className="p-3 text-zinc-500 font-medium text-right">Status</th>
                                         <th className="p-3 text-right text-zinc-500 font-medium">Link</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-white/5">
                                     {activities.map((act: any) => {
                                        const method = getTypeLabel(act);
                                        return (
                                         <tr key={act.id} className="hover:bg-white/5">
                                             <td className="p-3 text-zinc-400 whitespace-nowrap">
                                                 <div className="flex items-center gap-2">
                                                     <Clock className="w-3 h-3" />
                                                     {formatDate(act.createdAt)}
                                                 </div>
                                             </td>
                                             <td className="p-3 capitalize font-medium text-white/90">
                                                 {act.agentType} Generation
                                             </td>
                                             <td className="p-3">
                                                 <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                                     method.includes("Stripe") ? "bg-indigo-400/10 text-indigo-400" :
                                                     method.includes("Crypto") ? "bg-orange-400/10 text-orange-400" :
                                                     "bg-zinc-800 text-zinc-500"
                                                 }`}>
                                                    {method}
                                                 </span>
                                             </td>
                                              <td className="p-3 text-right font-mono font-bold text-white">
                                                 ${act.payment?.amount || "0.00"}
                                             </td>
                                             <td className="p-3 text-right">
                                                 <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                                     act.status === 'complete' ? 'bg-green-400/10 text-green-400' : 
                                                     act.status === 'failed' ? 'bg-red-400/10 text-red-400' : 'bg-yellow-400/10 text-yellow-400'
                                                 }`}>
                                                     {act.status}
                                                 </span>
                                             </td>
                                             <td className="p-3 text-right">
                                                 {act.micrositeUrl && (
                                                     <a 
                                                         href={act.micrositeUrl} 
                                                         target="_blank" 
                                                         rel="noopener noreferrer"
                                                         className="text-blue-400 hover:text-blue-300 inline-flex items-center justify-end gap-1"
                                                     >
                                                         Open <ExternalLink className="w-3 h-3" />
                                                     </a>
                                                 )}
                                             </td>
                                         </tr>
                                        )
                                     })}
                                 </tbody>
                             </table>
                         )}
                    </div>
                </div>

                {/* Credit Transactions */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden col-span-1 lg:col-span-2 mt-4">
                    <div className="p-4 border-b border-white/10 bg-white/5">
                         <h3 className="font-bold flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-orange-400" />
                            Credit Balance History
                        </h3>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto p-0">
                         {(!user.transactions || user.transactions.length === 0) ? (
                             <div className="p-8 text-center text-zinc-500 text-sm">No credit transactions found</div>
                         ) : (
                             <table className="w-full text-left text-sm">
                                 <thead className="sticky top-0 bg-zinc-900 border-b border-white/10 z-10">
                                     <tr>
                                         <th className="p-3 text-zinc-500 font-medium">Date</th>
                                         <th className="p-3 text-zinc-500 font-medium">Info</th>
                                         <th className="p-3 text-right text-zinc-500 font-medium">Credits</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-white/5">
                                     {[...user.transactions].reverse().map((tx: any, i: number) => (
                                         <tr key={i} className="hover:bg-white/5">
                                             <td className="p-3 text-zinc-400 whitespace-nowrap">
                                                 {formatDate(tx.date)}
                                             </td>
                                             <td className="p-3">
                                                 <div className="font-medium text-white/90">{tx.description}</div>
                                                 <div className="text-[10px] text-zinc-500 uppercase">{tx.type}</div>
                                             </td>
                                             <td className={`p-3 text-right font-mono font-bold ${tx.type === 'recharge' ? 'text-green-400' : 'text-red-400'}`}>
                                                 {tx.type === 'recharge' ? '+' : '-'}{Math.abs(tx.amount)}
                                             </td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         )}
                    </div>
                </div>
             </div>
        </div>
    );
}
