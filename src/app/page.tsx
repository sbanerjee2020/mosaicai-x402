"use client";

import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import UsageVisualizations from "@/components/UsageVisualizations";
import { motion } from "framer-motion";
import { useState } from "react";
import FAQModal from "@/components/FAQModal";
import AuthModal from "@/components/auth/AuthModal";
import { useWallet } from "@/context/WalletContext";

export default function Home() {
    const router = useRouter();
    const [showFAQ, setShowFAQ] = useState(false);
    const [showAuth, setShowAuth] = useState(false);
    const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'wallet'>('signin');
    const { isConnected, isAuthenticated } = useWallet();

    const openAuth = (tab: 'signin' | 'signup' | 'wallet') => {
        // Removed wallet help popup logic as per user request
        setAuthTab(tab);
        setShowAuth(true);
    };

    return (
        <main className="dark min-h-screen relative overflow-x-hidden selection:bg-blue-500/30">
            {/* Background System - Authoritative Layering */}
            <div className="bg-layer-1" />
            <div className="bg-overlay" />
            <div className="hero-content-shield" />

            <Header />

            {/* Content Body */}
            <div className="relative z-10 flex flex-col items-center">
                {/* Hero Section - The "Command Zone" */}
                <section className="hero w-full flex flex-col items-center justify-center pt-24 pb-12">
                    <div className="hero-content max-w-[960px] px-6 flex flex-col items-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="font-skmodernist font-bold text-[clamp(48px,5.5vw,68px)] leading-[1.05] tracking-[-0.02em] text-[#FFFFFF] mb-5 text-center lg:whitespace-nowrap"
                        >
                            Intelligence You Can Trust.<br />
                            Execution You Can Control.
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.8,
                                ease: [0.16, 1, 0.3, 1],
                                delay: 0.1,
                            }}
                            className="font-geistmono text-[18px] leading-[1.65] text-white/85 max-w-[760px] mb-10 text-center"
                        >
                            MosaicAI enables secure, multi-tenant AI agents to analyze, create, and
                            transact — with built-in micro-payments that ensure transparent,
                            accountable execution at every step.
                        </motion.p>

                            <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.8,
                                ease: [0.16, 1, 0.3, 1],
                                delay: 0.2,
                            }}
                            className="flex flex-col items-center gap-5"
                        >
                            {/* Action Buttons */}
                            {isAuthenticated ? (
                                <button
                                    onClick={() => router.push('/dashboard')}
                                    className="h-14 px-10 bg-[#2F6FDB] hover:bg-[#2558B0] text-white font-semibold text-lg rounded-[12px] transition-all shadow-[0_6px_28px_rgba(47,111,219,0.35)] active:scale-[0.98] w-full sm:w-auto flex items-center gap-2 group"
                                >
                                    Enter Workspace
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </button>
                            ) : (
                                <div className="flex flex-col sm:flex-row items-center gap-4">
                                    <button
                                        onClick={() => openAuth("wallet")}
                                        className="h-14 px-8 bg-[#2F6FDB] hover:bg-[#2558B0] text-white font-semibold text-base rounded-[12px] transition-all shadow-[0_6px_28px_rgba(47,111,219,0.35)] active:scale-[0.98] w-full sm:w-auto"
                                    >
                                        Connect Wallet
                                    </button>

                                    <button
                                        onClick={() => openAuth("signin")}
                                        className="h-14 px-8 bg-white text-black font-semibold text-base rounded-[12px] transition-all shadow-lg active:scale-[0.98] w-full sm:w-auto hover:bg-white hover:text-black"
                                    >
                                        Continue without Wallet
                                    </button>
                                </div>
                            )}

                            {/* Single-line Helper Text */}
                            {!isAuthenticated && (
                                <p className="text-white/70 text-sm text-center leading-snug">
                                    New here? Connect with MetaMask or continue without a wallet and add one
                                    later.{" "}
                                    <button
                                        onClick={() => setShowFAQ(true)}
                                        className="text-[#2F6FDB] hover:underline underline-offset-2 decoration-1"
                                    >
                                        New to wallets?
                                    </button>
                                </p>
                            )}
                        </motion.div>
                    </div>

                    {/* Capability Cards Section */}
                    <div className="w-full max-w-[1280px] px-6 mt-20 pb-24">
                        <UsageVisualizations />
                    </div>
                </section>
            </div>

            <AuthModal
                isOpen={showAuth}
                onClose={() => setShowAuth(false)}
                defaultTab={authTab}
            />

            <FAQModal isOpen={showFAQ} onClose={() => setShowFAQ(false)} />
        </main>
    );
}
