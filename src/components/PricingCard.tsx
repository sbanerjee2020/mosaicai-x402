"use client";

import { motion } from "framer-motion";


interface PricingCardProps {
    title: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    ctaText: string;
    highlight?: boolean;
    onCtaClick?: () => void;
    delay?: number;
}

export default function PricingCard({
    title,
    price,
    period,
    description,
    features,
    ctaText,
    highlight = false,
    onCtaClick,
    delay = 0
}: PricingCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className={`relative p-8 rounded-3xl border flex flex-col h-full ${
                highlight 
                ? "bg-zinc-900/80 border-indigo-500/50 shadow-2xl shadow-indigo-500/10" 
                : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60 transition-all"
            }`}
        >
            {highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full text-xs font-bold text-white uppercase tracking-wider shadow-lg">
                    Most Popular
                </div>
            )}

            <div className="mb-8">
                <h3 className={`text-xl font-bold mb-2 ${highlight ? "text-white" : "text-zinc-300"}`}>{title}</h3>
                <p className="text-zinc-500 text-sm h-10">{description}</p>
            </div>

            <div className="mb-8 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white tracking-tight">{price}</span>
                <span className="text-zinc-500 text-sm">/{period}</span>
            </div>

            <div className="flex-1 space-y-4 mb-8">
                {features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3">
                        <div className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${highlight ? "bg-indigo-500/20 text-indigo-400" : "bg-zinc-800 text-zinc-400"}`}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </div>
                        <span className="text-zinc-300 text-sm leading-tight">{feature}</span>
                    </div>
                ))}
            </div>

            <button
                onClick={onCtaClick}
                className={`w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all ${
                    highlight
                    ? "bg-white text-black hover:bg-zinc-200 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                    : "bg-zinc-800 text-white hover:bg-zinc-700 hover:text-white"
                }`}
            >
                {ctaText}
            </button>
        </motion.div>
    );
}
