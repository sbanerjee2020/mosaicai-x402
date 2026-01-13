"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { Zap, FileText, RotateCcw, Mic } from "lucide-react";
import MicrositeList from "@/components/MicrositeList";
import PaymentModal from "@/components/PaymentModal";

export default function Dashboard() {
    const { address, isConnected, refreshCredits } = useWallet();
    const router = useRouter();
    const searchParams = useSearchParams();
    const filter = searchParams.get("filter") || "all";
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Payment Logic from Pricing
    const [showPayment, setShowPayment] = useState(false);
    const [paymentPrice, setPaymentPrice] = useState("0.00");

    useEffect(() => {
        const plan = searchParams.get("plan");
        const price = searchParams.get("price");
        if (plan && price) {
            setPaymentPrice(price);
            setShowPayment(true);
        }
    }, [searchParams]);

    const handlePaymentSuccess = () => {
        setShowPayment(false);
        // Clean URL
        router.push("/dashboard");
    };

    const handleReset = async () => {
        if (!confirm("Reset all activity history? This will delete all tasks and reset your credits.")) return;
        
        try {
            const res = await fetch("/api/admin/reset", { 
                method: "POST",
                headers: { "x-wallet-address": address || "" }
            });
            if (res.ok) {
                await refreshCredits();
                setRefreshTrigger(prev => prev + 1);
            }
        } catch (e) {
            console.error("Reset failed", e);
        }
    };

    const handleCreateTask = (type: 'marketing' | 'lease' | 'podcast') => {
        router.push(`/create?type=${type}`);
    };

    if (!isConnected) {
         return (
             <div className="min-h-screen flex flex-col font-sans transition-colors">
                 <div className="flex-1 flex flex-col items-center justify-center min-h-screen p-6 text-center">
                     <div className="scale-125 mb-8">
                        <Header />
                     </div>
                     <h1 className="text-3xl font-bold mb-4">Connect Wallet</h1>
                     <p className="text-zinc-500 mb-8 max-w-md">Please connect your wallet to access your dashboard and view your tasks.</p>
                 </div>
             </div>
         );
    }

    return (
        <div className="min-h-screen">
            <main className="p-8">
                {/* Top Bar */}
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <p className="text-zinc-500">Welcome back, {address ? `${address.slice(0,6)}...${address.slice(-4)}` : 'Guest'}</p>
                    </div>
                      <div className="flex items-center gap-2">
                        <button 
                            onClick={handleReset}
                            className="p-3 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-900/30"
                            title="Reset Workspace"
                        >
                            <RotateCcw className="w-5 h-5" />
                        </button>
                        <Header showNav={false} showLogo={false} className="!px-0 !py-0" />
                      </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                     <button 
                        onClick={() => handleCreateTask('lease')}
                        className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl hover:shadow-green-500/10"
                     >
                        {/* Background Gradient Decorative */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-green-500/10 transition-colors" />
                        
                        <div className="relative z-10">
                            <div className="w-14 h-14 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6 text-green-500 group-hover:scale-110 group-hover:bg-green-500/20 transition-all duration-500 shadow-inner">
                                <FileText className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-black mb-2 tracking-tight group-hover:text-green-400 transition-colors">Analyze Lease</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed max-w-[280px]">
                                Extract financial terms, critical clauses, and risk factors from PDF documents in seconds.
                            </p>
                        </div>

                        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                            <div className="w-10 h-10 bg-green-500 text-black rounded-full flex items-center justify-center font-bold">
                                →
                            </div>
                        </div>
                     </button>

                     <button 
                        onClick={() => handleCreateTask('podcast')}
                        className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl hover:shadow-purple-500/10"
                     >
                        {/* Background Gradient Decorative */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-purple-500/10 transition-colors" />
                        
                        <div className="relative z-10">
                            <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 text-purple-500 group-hover:scale-110 group-hover:bg-purple-500/20 transition-all duration-500 shadow-inner">
                                <Mic className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-black mb-2 tracking-tight group-hover:text-purple-400 transition-colors">Podcast Generator</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed max-w-[280px]">
                                Turn complex real estate documents into engaging 2-person podcast scripts instantly.
                            </p>
                        </div>

                        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                            <div className="w-10 h-10 bg-purple-500 text-black rounded-full flex items-center justify-center font-bold">
                                →
                            </div>
                        </div>
                     </button>

                     <button 
                        onClick={() => handleCreateTask('marketing')}
                        className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl hover:shadow-blue-500/10"
                     >
                        {/* Background Gradient Decorative */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />

                        <div className="relative z-10">
                            <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 text-blue-500 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-500 shadow-inner">
                                <Zap className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-black mb-2 tracking-tight group-hover:text-blue-400 transition-colors">Offering Memorandum Creator</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed max-w-[280px]">
                                Transform property photos and details into high-conversion, professional offering memorandums.
                            </p>
                        </div>

                        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                            <div className="w-10 h-10 bg-blue-500 text-black rounded-full flex items-center justify-center font-bold">
                                →
                            </div>
                        </div>
                     </button>
                </div>

                <MicrositeList refreshTrigger={refreshTrigger} filter={filter} />
            </main>

            {showPayment && (
                <PaymentModal 
                    price={paymentPrice}
                    onSuccess={handlePaymentSuccess}
                    onCancel={() => {
                        setShowPayment(false);
                        router.push("/dashboard");
                    }}
                />
            )}
        </div>
    );
}
