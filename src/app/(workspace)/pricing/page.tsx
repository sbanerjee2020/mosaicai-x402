"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Shield, Sparkles, Database, Mic, Heart, Check, ArrowRight, Info, CreditCard, FileText } from "lucide-react";
import PaymentModal from "@/components/PaymentModal";
import { useWallet } from "@/context/WalletContext";

export default function PricingPage() {
    const router = useRouter();
    const { credits, refreshCredits } = useWallet();
    const [selectedBundle, setSelectedBundle] = useState<{ name: string; credits: number; price: string } | null>(null);

    const bundles = [
        {
            name: "Starter Pack",
            credits: 10,
            price: "1",
            description: "Perfect for testing a single analysis.",
            popular: false,
            color: "zinc"
        },
        {
            name: "Growth Pack",
            credits: 100,
            price: "9",
            description: "Standard pack for occasional professional use.",
            popular: true,
            color: "blue"
        },
        {
            name: "Pro Pack",
            credits: 600,
            price: "49",
            description: "High volume processing with a 20% bonus included.",
            popular: false,
            color: "purple"
        },
        {
            name: "Business Pack",
            credits: 1500,
            price: "99",
            description: "Maximum efficiency with a 50% volume discount.",
            popular: false,
            color: "indigo"
        }
    ];

    const rates = [
        { icon: FileText, agent: "Lease Analyzer", price: "$0.99", detail: "Base Analysis (per upload)" },
        { icon: Mic, agent: "Podcast Engine", price: "$1.99", detail: "Professional Synthesis" },
        { icon: Zap, agent: "Marketing Offering Memorandum", price: "$2.99", detail: "Direct OM + Digital Brochure" },
    ];

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30">
            <main className="pt-24 pb-20 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-4"
                    >
                        <Zap className="w-3 h-3" /> Professional Agent Access
                    </motion.div>
                    
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-3xl md:text-5xl font-black tracking-tight leading-tight"
                    >
                        Premium intelligence, <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">on your terms.</span>
                    </motion.h1>
                    
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-zinc-500 text-base max-w-2xl mx-auto font-medium"
                    >
                        Purchase credits on-demand. Each credit provides access to high-fidelity AI models and autonomous agent workflows.
                    </motion.p>
                </div>

                {/* Credit Bundles */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
                    {bundles.map((bundle, i) => (
                        <motion.div
                            key={bundle.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className={`relative group p-6 rounded-3xl border transition-all duration-500 hover:scale-[1.02] ${
                                bundle.popular 
                                ? 'bg-zinc-900 border-indigo-500/50 shadow-2xl shadow-indigo-500/10' 
                                : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                            }`}
                        >
                            {bundle.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
                                    Recommended
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-1">{bundle.name}</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-black">{bundle.credits}</span>
                                    <span className="text-zinc-500 text-sm font-bold">Credits</span>
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <span className="text-xl font-bold">${bundle.price}</span>
                                    <span className="text-zinc-600 text-xs">USD</span>
                                </div>
                            </div>

                            <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
                                {bundle.description}
                            </p>

                            <button 
                                onClick={() => setSelectedBundle(bundle)}
                                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${
                                    bundle.popular
                                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xl shadow-indigo-500/20'
                                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                }`}
                            >
                                Purchase Bundle
                            </button>
                        </motion.div>
                    ))}
                </div>

                {/* FAQ / Rate Card */}
                <div className="grid lg:grid-cols-2 gap-16 items-start border-t border-zinc-900 pt-24">
                    <div>
                        <h2 className="text-3xl font-black mb-6">Agent Execution Rates</h2>
                        <p className="text-zinc-500 mb-10 leading-relaxed font-serif">
                            Billed at a base rate per task. Our Lease Analyzer also scales based on document length to ensure deep context processing.
                        </p>
                        
                        <div className="space-y-4 text-left">
                            {rates.map((rate, i) => (
                                <div key={i} className="flex items-center justify-between p-6 bg-zinc-900/30 border border-zinc-800/50 rounded-2xl group hover:border-zinc-700 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 transition-colors">
                                            <rate.icon className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white leading-none mb-1">{rate.agent}</h4>
                                            <p className="text-xs text-zinc-600 font-medium uppercase tracking-wider">{rate.detail}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs text-zinc-500 uppercase font-black block mb-1">Base Price</span>
                                        <span className="text-lg font-black text-indigo-400">{rate.price}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="bg-gradient-to-br from-indigo-500/10 to-transparent p-12 rounded-[32px] border border-indigo-500/10">
                            <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                                <Shield className="w-6 h-6 text-indigo-400" /> Professional Scaling
                            </h3>
                            <div className="space-y-6">
                                <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                                    <h4 className="text-sm font-black text-zinc-300 uppercase tracking-widest mb-3">Scale-Sensitive Pricing</h4>
                                    <ul className="text-xs text-zinc-500 space-y-2 font-medium">
                                        <li className="flex justify-between"><span>Base Document Limit</span> <span className="text-zinc-300 font-bold">5 MB</span></li>
                                        <li className="flex justify-between"><span>Beyond 5 MB</span> <span className="text-zinc-300 font-bold">+2 Credits / 1 MB</span></li>
                                    </ul>
                                </div>

                                <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                                    <h4 className="text-sm font-black text-zinc-300 uppercase tracking-widest mb-3">Flat-Rate Tasks</h4>
                                    <ul className="text-xs text-zinc-500 space-y-2 font-medium">
                                        <li className="flex justify-between"><span>Podcast Engine</span> <span className="text-zinc-300 font-bold">20 Credits Base</span></li>
                                        <li className="flex justify-between"><span>Offering Memorandum</span> <span className="text-zinc-300 font-bold">30 Credits Base</span></li>
                                    </ul>
                                </div>

                                <div className="p-4 bg-zinc-800/30 rounded-2xl border border-zinc-700/50 text-center">
                                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.2em]">High-fidelity models utilized for all executions</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-zinc-900/30 p-8 rounded-3xl border border-zinc-800">
                             <div className="grid gap-6">
                                {[
                                    { title: "Enterprise Grade", text: "Secure Stripe processing and on-chain transparency." },
                                    { title: "Volume Incentives", text: "Large credit packs include up to 50% additional value." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                            <Check className="w-3 h-3 text-indigo-400" />
                                        </div>
                                        <div>
                                            <h5 className="font-bold text-zinc-200 mb-1 leading-tight">{item.title}</h5>
                                            <p className="text-xs text-zinc-500 leading-relaxed font-medium">{item.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Quote */}
                <div className="mt-32 text-center text-zinc-700">
                    <p className="text-xs font-bold uppercase tracking-[0.2em]">Efficiency powered by x402 Protocol & Mosaic AI Agents</p>
                </div>
            </main>

            {/* Payment Modal Integration */}
            <AnimatePresence>
                {selectedBundle && (
                    <PaymentModal 
                        price={selectedBundle.price}
                        creditsToBuy={selectedBundle.credits}
                        onSuccess={(txId) => {
                            setSelectedBundle(null);
                            router.push(`/payment-success?payment_intent=${txId}`);
                        }}
                        onCancel={() => setSelectedBundle(null)}
                        mode="recharge"
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
