"use client";

import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import UsageVisualizations from "@/components/UsageVisualizations";
import { motion } from "framer-motion";
import { useState } from "react";
import FAQModal from "@/components/FAQModal";
import ConnectActionModal from "@/components/ConnectActionModal";
import { useWallet } from "@/context/WalletContext";

export default function Home() {
    const router = useRouter();
    const [showFAQ, setShowFAQ] = useState(false);
    const [showConnectModal, setShowConnectModal] = useState(false);
    const { isConnected, connect } = useWallet();

    const handleExplore = async () => {
        if (!isConnected) {
            setShowConnectModal(true);
            return;
        }
        
        router.push("/dashboard");
    };

    return (
        <main className="dark min-h-screen relative overflow-x-hidden selection:bg-blue-500/30">
            {/* Background System - Authoritative Layering */}
            <div className="bg-layer-1" />
            <div className="bg-layer-2" />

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
                            Your AI Workforce for Real Estate.
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                            className="font-geistmono text-[20px] leading-[1.6] text-white/80 max-w-[840px] mb-8 text-center"
                        >
                            Run analysis, generate investor materials, and execute payments using on-demand AI agents
                            with full control over cost and output.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                            className="flex flex-col items-center"
                        >
                            <button
                                onClick={handleExplore}
                                className="h-14 px-9 bg-[#2F6FDB] hover:bg-[#3A7CF0] text-[#FFFFFF] font-satoshi font-medium text-base rounded-[12px] transition-all shadow-[0_14px_40px_rgba(0,0,0,0.6)] active:scale-[0.95]"
                            >
                                Enter the Workspace
                            </button>
                        </motion.div>
                    </div>

                    {/* Capability Cards Section */}
                    <div className="w-full max-w-[1280px] px-6 mt-16 pb-24">
                        <UsageVisualizations />
                    </div>
                </section>
            </div>
            
            <ConnectActionModal 
                isOpen={showConnectModal} 
                onClose={() => setShowConnectModal(false)}
                onConnect={connect}
                onViewInstructions={() => setShowFAQ(true)}
            />

            <FAQModal isOpen={showFAQ} onClose={() => setShowFAQ(false)} />
        </main>
    );
}
