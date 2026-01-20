"use client";

import { motion } from "framer-motion";
import { FileText, Mic, Building2, Zap } from "lucide-react";

const visualizations = [
  {
    title: "Lease Abstraction",
    description: "Extract critical clauses and financial terms from complex lease documents with legal-grade precision.",
    color: "#4FD1C5",
    icon: FileText
  },
  {
    title: "Audio Intelligence",
    description: "Convert property details into engaging, multi-speaker podcasts with native Gemini audio generation.",
    color: "#A78BFA",
    icon: Mic
  },
  {
    title: "OM Creator",
    description: "Instantly transform property brochures into premium, interactive offering memorandums with AI-driven insights.",
    color: "#60A5FA",
    icon: Building2
  },
  {
    title: "Micro Payments",
    description: "Seamless agent-to-agent value transfer powered by the Agentic Payments protocol.",
    color: "#FBBF24",
    icon: Zap
  }
];

export default function UsageVisualizations() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-[1280px]">
      {visualizations.map((v, i) => {
        const Icon = v.icon;
        return (
          <motion.div
            key={i}
            whileHover={{
              y: -6,
              transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
            }}
            style={{
              '--hover-accent': v.color,
              '--hover-accent-shadow': `${v.color}20`
            } as any}
            className="group relative backdrop-blur-[22px] border border-white/[0.16] rounded-[18px] p-[24px_22px] min-h-[260px] max-w-[300px] flex flex-col items-start text-left transition-all duration-300 hover:border-[var(--hover-accent)] hover:shadow-[0_20px_50px_var(--hover-accent-shadow)] cursor-default overflow-hidden"
            tabIndex={0}
          >
            {/* Background Internal Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-white/[0.04] -z-10" />

            {/* Neon Icon */}
            <div
              className="mb-[16px] p-0"
              style={{
                color: v.color,
                filter: `drop-shadow(0 0 10px ${v.color}99)`
              }}
            >
              <Icon size={24} strokeWidth={1.5} />
            </div>

            <h3 className="font-satoshi text-[20px] font-semibold text-[#FFFFFF] mb-[12px] leading-[1.35] tracking-normal">
              {v.title}
            </h3>

            <p className="font-satoshi text-[16px] font-medium text-white/78 leading-[1.7] pb-[8px]">
              {v.description}
            </p>

            {/* Implicit glow effect base layer */}
            <div className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-10"
              style={{ background: `radial-gradient(circle at 10% 10%, ${v.color} 0%, transparent 50%)` }} />
          </motion.div>
        );
      })}
    </div>
  );
}
