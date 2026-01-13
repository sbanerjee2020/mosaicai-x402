"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import UsageVisualizations from "@/components/UsageVisualizations";
import { useWallet } from "@/context/WalletContext";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const { isConnected, connect, isConnecting } = useWallet();

  const handleExplore = async () => {
      if (!isConnected) {
          try {
            await connect();
            router.push("/dashboard");
            return;
          } catch(e) {
            console.error("Connection failed:", e);
            return;
          }
      }
      router.push("/dashboard");
  };

  return (
    <main className="min-h-screen flex flex-col items-center bg-zinc-950 text-white relative overflow-x-hidden transition-colors duration-300">
      
      <Header />

      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-400/10 rounded-full blur-[100px]" />
      </div>

      <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 w-full max-w-6xl flex flex-col items-center mt-32 px-6"
        >
            <div className="text-center mb-16">
                <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
                    Intelligence for the <br /> New Real Estate Economy
                </h1>
                <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
                    Mosaic AI leverages the Micro Payment Protocol to deliver autonomous agents for property marketing, legal analysis, and protocol-native payments.
                </p>
                <button 
                    onClick={handleExplore}
                    disabled={isConnecting}
                    className="px-10 py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/10 disabled:opacity-70"
                >
                    {isConnecting ? "Connecting Wallet..." : (isConnected ? "Enter Workspace" : "Connect Wallet to Explore")}
                </button>
                {!isConnected && (
                    <p className="text-xs text-zinc-500 mt-4">
                        * OpenAI & Micro Payment Protocol require wallet authentication
                    </p>
                )}
            </div>

            <UsageVisualizations />

            <div className="mt-20 text-center pb-20">
                <p className="text-zinc-500 text-sm uppercase tracking-widest font-bold">Powered by Agentic Payments Protocol</p>
            </div>
        </motion.div>
    </main>
  );
}
