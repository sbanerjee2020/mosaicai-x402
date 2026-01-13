"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { motion } from "framer-motion";
import Link from "next/link";
import MicrositeList from "@/components/MicrositeList";

// Inline Icons to avoid dependency issues
const Lock = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
);

const ShieldCheck = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
);

const Copy = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);

const ExternalLink = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
);

const History = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l4 2"></path></svg>
);

interface MicrositeRecord {
    id: string;
    address: string;
    createdAt: string;
    micrositeUrl: string;
    status: string;
    analysis?: {
        zoning?: string;
    }
}

export default function VaultPage() {
    const { address, isConnected, connect } = useWallet();
    const [credits, setCredits] = useState<number>(0);

    useEffect(() => {
        if (address) {
            // Load Credits
            const creditKey = `x402_credits_${address}`;
            const stored = localStorage.getItem(creditKey);
            setCredits(stored ? parseInt(stored) : 0);
        }
    }, [address]);

    if (!isConnected) {
        return (
            <div className="min-h-screen bg-zinc-950 pt-24 px-6 flex flex-col items-center justify-center text-center">
                 <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center mb-6 ring-2 ring-zinc-800">
                    <Lock className="w-8 h-8 text-zinc-600" />
                 </div>
                 <h1 className="text-3xl font-bold text-white mb-2">Secure Vault Locked</h1>
                 <p className="text-zinc-400 mb-8 max-w-md">
                     Connect your wallet to access your private analysis history, credits, and subscription details.
                 </p>
                 <button 
                    onClick={() => connect()}
                    className="px-8 py-3 rounded-full bg-white text-black font-bold hover:bg-zinc-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                >
                    Connect Wallet to Unlock
                 </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-white pt-24 pb-20 px-6">
            <div className="max-w-5xl mx-auto">
                <header className="mb-12">
                    <div className="flex items-center gap-3 mb-2">
                        <ShieldCheck className="text-green-500 w-6 h-6" />
                        <span className="text-green-500 text-xs font-mono tracking-widest uppercase">Secure Environment</span>
                    </div>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">
                        My Vault
                    </h1>
                    <p className="text-zinc-500 mt-2">Manage your assets, credits, and analysis history.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {/* User Card */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-blue-500/20 transition-all" />
                        <h3 className="text-zinc-400 text-sm font-medium mb-1">Wallet Connected</h3>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="font-mono text-lg">{address?.slice(0,6)}...{address?.slice(-4)}</span>
                            <button className="text-zinc-600 hover:text-white"><Copy className="w-4 h-4" /></button>
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-xs text-zinc-300">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Active Session
                        </div>
                    </motion.div>

                    {/* Credits Card */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-purple-500/20 transition-all" />
                        <h3 className="text-zinc-400 text-sm font-medium mb-1">Analysis Credits</h3>
                        <div className="flex items-baseline gap-1 mb-4">
                            <span className="text-4xl font-bold text-white">{credits}</span>
                            <span className="text-zinc-500 text-sm">available</span>
                        </div>
                        <Link href="/pricing" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                            Buy more credits <ExternalLink className="w-3 h-3" />
                        </Link>
                    </motion.div>

                    {/* Plan Card */}
                     <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-orange-500/20 transition-all" />
                        <h3 className="text-zinc-400 text-sm font-medium mb-1">Current Plan</h3>
                        <div className="mb-4">
                            <span className="text-2xl font-bold text-white">Starter</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-orange-500 h-full w-[25%]" />
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2">Free Tier Limit</p>
                    </motion.div>
                </div>

                {/* History Section */}
                <div className="border border-zinc-800 rounded-2xl bg-zinc-900/30 overflow-hidden min-h-[400px]">
                    <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                        <div className="flex items-center gap-2">
                             <History className="w-5 h-5 text-zinc-400" />
                             <h2 className="font-bold text-lg">Analysis History</h2>
                        </div>
                    </div>

                    <div className="p-6">
                        <MicrositeList refreshTrigger={0} filter="all" />
                    </div>
                </div>
            </div>
        </div>
    );
}
