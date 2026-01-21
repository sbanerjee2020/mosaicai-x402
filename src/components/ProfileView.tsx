
"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import { Loader2, Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, Clock, Globe, Plus } from "lucide-react";
import { DARRecord } from "@/types/property";

interface Transaction {
    id: string;
    type: 'spend' | 'recharge';
    amount: string;
    description: string;
    date: string;
    hash?: string;
    pkg?: string; // For recharges
}

export default function ProfileView() {
    const { address, credits, balance, refreshCredits } = useWallet();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'spend' | 'recharge'>('all');

    useEffect(() => {
        if (!address) return;
        
        const fetchData = async () => {
            setLoading(true);
            try {
                // Parallel Fetch: Tasks (Legacy Spends) & User Profile (Recharges/New Spends)
                const [tasksRes, userRes] = await Promise.all([
                    fetch("/api/tasks", { headers: { "x-wallet-address": address } }),
                    fetch(`/api/user/credits?walletAddress=${address}`)
                ]);

                const tasksData = await tasksRes.json();
                const userData = await userRes.json();
                
                const tasksRaw: DARRecord[] = Array.isArray(tasksData) ? tasksData : (tasksData.records || []);
                const userTxns: any[] = userData.transactions || [];
                const processedPayments: string[] = userData.processedPayments || [];

                // Filter out pending (unpaid) tasks
                const tasks = tasksRaw.filter(t => t.status !== 'pending_payment');

                const newTxns: Transaction[] = [];

                // 1. Prepare System Transactions (Recharges & New Spends)
                const systemTxns: (Transaction & { matched?: boolean })[] = userTxns.map((tx, i) => ({
                    id: `tx-${i}-${Date.now()}`,
                    type: tx.type,
                    amount: tx.amount.toString(),
                    description: tx.description || (tx.type === 'recharge' ? "Credit Purchase" : "Service Usage"),
                    date: tx.date,
                    hash: tx.metadata?.paymentId,
                    metadata: tx.metadata // Keep metadata for linking
                }));

                // 2. Process Tasks: Match with System Spends or Add as Legacy
                tasks.forEach(task => {
                    const taskDate = new Date(task.payment?.timestamp || task.createdAt);
                    
                    // Look for a matching "Service Usage" transaction
                    const matchingTxn = systemTxns.find(tx => 
                        !tx.matched && (
                            // Method A: Direct Link (TaskId sent as PaymentId)
                            tx.hash === task.id ||
                            // Method B: Heuristic (Time & Description match)
                            (tx.type === 'spend' && 
                            (tx.description === 'Service Usage' || tx.description === 'System Usage') &&
                            Math.abs(new Date(tx.date).getTime() - taskDate.getTime()) < 600000)
                        )
                    );

                    if (matchingTxn) {
                        // MERGE: Use System cost + Task description
                        matchingTxn.description = `Analysis: ${task.agentType}`;
                        matchingTxn.matched = true;
                    } else if (task.payment) {
                        // LEGACY: No matching system txn, add as standalone
                        newTxns.push({
                            id: task.id,
                            type: 'spend',
                            amount: task.payment.amount || "0",
                            description: `Analysis: ${task.agentType}`,
                            date: taskDate.toISOString(),
                            hash: task.payment.txHash
                        });
                    }
                });

                // 3. Add all System Transactions (including the ones we just updated/merged)
                systemTxns.forEach(tx => {
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    const { matched: _matched, ...cleanTx } = tx; // remove internal 'matched' flag
                    newTxns.push(cleanTx);
                });

                // 4. Infer Legacy Recharges from processedPayments
                const loggedPaymentIds = new Set(userTxns.map(t => t.metadata?.paymentId).filter(Boolean));
                processedPayments.forEach((pid, i) => {
                    if (!loggedPaymentIds.has(pid)) {
                        newTxns.push({
                            id: `legacy-${i}`,
                            type: 'recharge',
                            amount: "?", 
                            description: "Legacy Credit Purchase",
                            date: new Date(0).toISOString(),
                            hash: pid
                        });
                    }
                });

                setTransactions(newTxns.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [address, credits]);

    const filteredTxns = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);

    if (!address) return <div className="text-zinc-500">Connect wallet to view profile.</div>;

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
            {/* Header */}
            <h1 className="text-3xl font-bold mb-2 text-zinc-900 dark:text-white">My Profile</h1>
            <p className="text-zinc-600 dark:text-zinc-500 mb-8">Manage your wallet connection and view transaction history.</p>

            {/* Wallet Stats Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <div className="bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-zinc-950 border border-zinc-200 dark:border-zinc-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 dark:opacity-10">
                        <Wallet className="w-32 h-32 text-indigo-500" />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                             <div className="text-zinc-600 dark:text-zinc-400 text-sm font-medium uppercase tracking-widest">Current Balance</div>
                             <div className="flex items-center gap-1 bg-zinc-200/50 dark:bg-zinc-800/50 px-2 py-1 rounded text-[10px] text-zinc-600 dark:text-zinc-400 font-mono border border-zinc-300/50 dark:border-zinc-700/50">
                                <Globe className="w-3 h-3" />
                                {address ? "Base Sepolia" : "Disconnected"}
                             </div>
                        </div>
                        <div className="text-5xl font-black text-zinc-900 dark:text-white mb-4">{credits} <span className="text-lg text-indigo-600 dark:text-indigo-400 font-normal">Credits</span></div>
                        
                        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 font-medium mb-1">
                            <span className="text-xs uppercase tracking-widest text-zinc-500">Wallet Balance</span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                             <span className="text-zinc-500 text-lg">Ξ</span> {balance || "0.00"} <span className="text-sm font-normal text-zinc-500">ETH</span>
                        </div>

                        <p className="text-zinc-600 dark:text-zinc-600 text-xs font-mono mb-8 bg-zinc-100 dark:bg-zinc-900/50 inline-block px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 break-all">{address}</p>

                        <div className="flex gap-4">
                            <button onClick={() => window.location.href = '/pricing'} className="flex items-center gap-2 text-xs font-bold bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 px-4 py-2 rounded-lg transition-colors shadow-lg shadow-zinc-200 dark:shadow-white/10">
                                <Plus className="w-3 h-3" /> Add Credits
                            </button>
                            <button onClick={() => refreshCredits()} className="flex items-center gap-2 text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white px-4 py-2 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-700">
                                <Clock className="w-3 h-3" /> Refresh Balance
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-8 rounded-3xl flex flex-col justify-center">
                    <div className="mb-6">
                        <div className="text-zinc-600 dark:text-zinc-400 text-xs uppercase tracking-widest mb-1">Total Spent</div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                            {transactions.filter(t => t.type === 'spend').reduce((acc, t) => acc + parseFloat(t.amount), 0).toFixed(2)} Credits
                        </div>
                    </div>
                    <div>
                        <div className="text-zinc-600 dark:text-zinc-400 text-xs uppercase tracking-widest mb-1">Tasks Completed</div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-white">{transactions.length}</div>
                    </div>
                </div>
            </div>

            {/* Transactions */}
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-100 dark:bg-zinc-900/50">
                    <h3 className="font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                        <CreditCard className="w-4 h-4 text-zinc-500 dark:text-zinc-400" /> 
                        Transaction History
                    </h3>
                    <div className="flex bg-zinc-200 dark:bg-zinc-800 p-1 rounded-lg">
                        <button 
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${filter === 'all' ? 'bg-zinc-900 dark:bg-white text-white dark:text-black' : 'text-zinc-600 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                        >
                            All
                        </button>
                        <button 
                            onClick={() => setFilter('spend')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${filter === 'spend' ? 'bg-zinc-900 dark:bg-white text-white dark:text-black' : 'text-zinc-600 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                        >
                            Spends
                        </button>
                        <button 
                            onClick={() => setFilter('recharge')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${filter === 'recharge' ? 'bg-zinc-900 dark:bg-white text-white dark:text-black' : 'text-zinc-600 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                        >
                            Recharges
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-zinc-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                        Loading history...
                    </div>
                ) : filteredTxns.length === 0 ? (
                    <div className="p-12 text-center text-zinc-600 border-t border-zinc-800/50">
                        No transactions found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-zinc-600 dark:text-zinc-400">
                            <thead className="bg-zinc-200/50 dark:bg-zinc-950/50 text-xs uppercase font-medium text-zinc-600 dark:text-zinc-500">
                                <tr>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                    <th className="px-6 py-4 text-right">Method</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                                {filteredTxns.map((tx, i) => (
                                    <tr key={i} className="hover:bg-zinc-100 dark:hover:bg-zinc-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            {tx.type === 'spend' ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase tracking-wide">
                                                    <ArrowUpRight className="w-3 h-3" /> Spend
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-[10px] font-bold uppercase tracking-wide">
                                                    <ArrowDownLeft className="w-3 h-3" /> Credit
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-zinc-900 dark:text-white font-medium">
                                            {tx.description}
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs">
                                            {new Date(tx.date).toLocaleDateString()} <span className="text-zinc-600">{new Date(tx.date).toLocaleTimeString()}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-mono text-zinc-900 dark:text-white">
                                            {tx.type === 'spend' ? '-' : '+'}{tx.amount} Credits
                                        </td>
                                        <td className="px-6 py-4 text-right text-[10px] uppercase font-bold tracking-wider text-zinc-600">
                                            {tx.hash ? (tx.hash.startsWith('pi_') ? 'Card' : 'Crypto') : 'System'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
