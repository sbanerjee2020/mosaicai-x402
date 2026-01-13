"use client";

import { useState } from "react";
import React from "react"; // Added to ensure React is in scope if needed implicitly
import { motion } from "framer-motion";
import Header from "@/components/Header";
import PricingCard from "@/components/PricingCard";

import { useRouter } from "next/navigation";

export default function PricingPage() {
    const router = useRouter();
    const [isAnnual, setIsAnnual] = useState(false);

    const plans = [
        {
            title: "Starter",
            price: "$0",
            period: "mo",
            description: "Perfect for testing the waters and small personal projects.",
            features: [
                "3 Basic Property Analyses / mo",
                "Community Support",
                "Standard Processing Speed",
                "Single User"
            ],
            ctaText: "Start for Free",
            highlight: false
        },
        {
            title: "Pro",
            price: "$0.50", // Set to $0.50 (Stripe minimum) for testing
            period: "mo",
            description: "For serious agents and investors who need power and speed.",
            features: [
                "Unlimited Property Analyses",
                "Lease Analyzer Agent Access",
                "Priority Processing (2x Speed)",
                "Export to PDF & Excel",
                "Email Support"
            ],
            ctaText: "Get Started",
            highlight: true
        },
        {
            title: "Enterprise",
            price: "Custom",
            period: "year",
            description: "Tailored solutions for large teams and brokerages.",
            features: [
                "Custom Integration & API Access",
                "Dedicated Account Manager",
                "White-label Reports",
                "Team Collaboration Vault",
                "SLA & 99.9% Uptime"
            ],
            ctaText: "Contact Sales",
            highlight: false
        }
    ];

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-indigo-500/30">
            <main className="pt-20 pb-20 px-6 max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-16 space-y-4">
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-3xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent"
                    >
                        Simple, transparent pricing
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-lg text-zinc-400 max-w-2xl mx-auto"
                    >
                        Choose the plan that's right for you. Change or cancel anytime.
                    </motion.p>

                    {/* Toggle */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center justify-center gap-4 mt-8"
                    >
                        <span className={`text-sm font-medium ${!isAnnual ? "text-white" : "text-zinc-500"}`}>Monthly</span>
                        
                        <button 
                            onClick={() => setIsAnnual(!isAnnual)}
                            className="w-14 h-8 bg-zinc-800 rounded-full p-1 relative transition-colors hover:bg-zinc-700"
                        >
                            <motion.div 
                                animate={{ x: isAnnual ? 24 : 0 }}
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                className="w-6 h-6 bg-white rounded-full shadow-md"
                            />
                        </button>
                        
                        <span className={`text-sm font-medium ${isAnnual ? "text-white" : "text-zinc-500"}`}>
                            Yearly <span className="text-indigo-400 text-xs ml-1 font-bold">SAVE 25%</span>
                        </span>
                    </motion.div>
                </div>

                {/* Cards Grid */}
                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {plans.map((plan, index) => (
                        <PricingCard 
                            key={plan.title}
                            {...plan}
                            delay={0.3 + (index * 0.1)}
                            onCtaClick={() => {
                                // "Starter" is simply "Go to Dashboard" (Free)
                                // "Pro" / "Enterprise" can trigger the payment modal on Dashboard via query param
                                if (plan.title === "Starter") {
                                    router.push("/dashboard");
                                } else {
                                    const priceVal = plan.price.replace("$", "").replace("Custom", "99"); 
                                    router.push(`/dashboard?plan=${plan.title.toUpperCase()}&price=${priceVal}`);
                                }
                            }}
                        />
                    ))}
                </div>

                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-20 text-center border-t border-zinc-900 pt-10"
                >
                    <p className="text-zinc-500 text-sm">
                        Trusted by top agents at <span className="text-zinc-300">Compass</span>, <span className="text-zinc-300">Douglas Elliman</span>, and <span className="text-zinc-300">Coldwell Banker</span>.
                    </p>
                </motion.div>
            </main>
        </div>
    );
}
