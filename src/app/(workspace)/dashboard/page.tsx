"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { Zap, FileText, RotateCcw, Mic, LayoutDashboard, History, User, ChevronLeft, LayoutGrid, List, Trash2 } from "lucide-react";
import MicrositeList from "@/components/MicrositeList";
import PaymentModal from "@/components/PaymentModal";
import ProfileView from "@/components/ProfileView";

export default function Dashboard() {
    const { address, isConnected, refreshCredits } = useWallet();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Payment Logic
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
        router.push("/dashboard");
    };

    const handleCreateTask = (type: 'marketing' | 'lease' | 'podcast') => {
        router.push(`/create?type=${type}`);
    };

    const handleClearHistory = async () => {
        if (!address || !confirm("Clear all activity history? This cannot be undone.")) return;
        try {
            const res = await fetch("/api/tasks/clear", { 
                method: "POST",
                headers: { "x-wallet-address": address }
            });
            if (res.ok) {
                setRefreshTrigger(prev => prev + 1);
            }
        } catch (err) { console.error(err); }
    };

    const currentView = searchParams.get("view") || "create";
    const filter = searchParams.get("filter") || "all";

    return (
        <div className="min-h-screen">
            <main className="p-8 max-w-7xl mx-auto">
                
                {/* --- VIEW: CREATE (DASHBOARD) --- */}
                {currentView === 'create' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="mb-8 text-center pt-4">
                            <h1 className="text-3xl font-extrabold mb-3 bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent">
                                What would you like to create?
                            </h1>
                            <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-2xl mx-auto">
                                Deploy specialized AI agents to analyze documents, generate content, and automate detailed workflows.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             {/* LEASE AGENT */}
                             {/* ... KEEP BUTTONS AS IS, JUST WRAPPING ... */}
                             <button onClick={() => handleCreateTask('lease')} className="group relative bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl text-left hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl hover:shadow-green-900/10 dark:hover:shadow-green-900/20 overflow-hidden">
                                <div className="absolute inset-0 bg-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mb-6 text-green-600 dark:text-green-500 group-hover:scale-110 transition-transform duration-500 relative z-10 border border-green-500/20">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors relative z-10">Lease Analysis</h3>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 relative z-10">
                                    Extract financial terms, critical clauses, and risk factors from PDF documents in seconds.
                                </p>
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-green-600 dark:text-green-500 relative z-10 group-hover:translate-x-2 transition-transform">
                                    Extract Lease →
                                </span>
                             </button>

                             {/* PODCAST AGENT */}
                             {/* ... */}
                             <button onClick={() => handleCreateTask('podcast')} className="group relative bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl text-left hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-900/10 dark:hover:shadow-purple-900/20 overflow-hidden">
                                <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-6 text-purple-600 dark:text-purple-500 group-hover:scale-110 transition-transform duration-500 relative z-10 border border-purple-500/20">
                                    <Mic className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors relative z-10">Podcast Generator</h3>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 relative z-10">
                                    Turn complex real estate documents into engaging 2-person podcast scripts instantly.
                                </p>
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 dark:text-purple-500 relative z-10 group-hover:translate-x-2 transition-transform">
                                    Generate Podcast →
                                </span>
                             </button>

                             {/* MARKETING AGENT */}
                              <button onClick={() => handleCreateTask('marketing')} className="group relative bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl text-left hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/10 dark:hover:shadow-blue-900/20 overflow-hidden">
                                <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 text-blue-600 dark:text-blue-500 group-hover:scale-110 transition-transform duration-500 relative z-10 border border-blue-500/20">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors relative z-10">Offering Memorandum Creator</h3>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 relative z-10">
                                    Transform property photos and details into high-conversion, professional offering memorandums.
                                </p>
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-500 relative z-10 group-hover:translate-x-2 transition-transform">
                                    Generate OM →
                                </span>
                             </button>
                        </div>
                    </div>
                )}

                {/* --- VIEW: HISTORY --- */}
                {currentView === 'history' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        
                        {/* HEADER: Title & Actions */}
                        <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
                            <div>
                                <h2 className="text-3xl font-bold mb-2 text-zinc-900 dark:text-white">Activity History</h2>
                                <p className="text-zinc-600 dark:text-zinc-400">View and manage your past agent deployments.</p>
                            </div>

                            <div className="flex items-center gap-4">
                                <button 
                                    onClick={handleClearHistory}
                                    className="flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-red-600 dark:hover:text-red-400 transition-colors uppercase tracking-wider group bg-zinc-100 dark:bg-zinc-900/50 px-3 py-2 rounded-lg border border-transparent hover:border-red-500/30"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Clear History
                                </button>

                                <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                    <button 
                                        onClick={() => setViewMode('grid')}
                                        className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow ring-1 ring-zinc-200 dark:ring-white/10' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                                        title="Grid View"
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => setViewMode('list')}
                                        className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow ring-1 ring-zinc-200 dark:ring-white/10' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                                        title="List View"
                                    >
                                        <List className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* FILTERS (Top Bar) */}
                        <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-2 scrollbar-hide">
                            {[
                                { id: 'all', label: 'All Activity', icon: LayoutDashboard },
                                { id: 'lease', label: 'Lease Abstracts', icon: FileText },
                                { id: 'podcast', label: 'Podcasts', icon: Mic },
                                { id: 'marketing', label: 'Marketing OMs', icon: Zap },
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => router.push(`/dashboard?view=history&filter=${item.id}`)}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap border ${
                                        filter === item.id 
                                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-black border-zinc-900 dark:border-white shadow-lg shadow-zinc-200 dark:shadow-white/10 scale-105' 
                                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    <item.icon className={`w-4 h-4 ${filter === item.id ? 'text-white dark:text-black' : 'text-zinc-500'}`} />
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <MicrositeList refreshTrigger={refreshTrigger} filter={filter} viewMode={viewMode} />
                    </div>
                )}

                {/* --- VIEW: PROFILE --- */}
                {currentView === 'profile' && (
                    <div className="max-w-4xl mx-auto pt-8">
                        <ProfileView />
                    </div>
                )}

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
