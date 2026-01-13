"use client";

import { motion } from "framer-motion";

const visualizations = [
  {
    title: "Lease Abstraction",
    subtitle: "Lease Analyzer",
    description: "Extract critical clauses and financial terms from complex lease documents with legal-grade precision.",
    icon: "📄",
    color: "green"
  },
  {
    title: "Audio Intelligence",
    subtitle: "Podcast Agent",
    description: "Convert property details into engaging, multi-speaker podcasts with native Gemini audio generation.",
    icon: "🎙️",
    color: "pink"
  },
  {
    title: "Offering Memorandum Creator",
    subtitle: "Offering Memorandum",
    description: "Instantly transform property brochures into premium, interactive offering memorandums with AI-driven insights.",
    icon: "🏠",
    color: "blue"
  },
  {
    title: "Micro Payment Protocol",
    subtitle: "Agentic Payments",
    description: "Seamless agent-to-agent value transfer powered by the Agentic Payments protocol.",
    icon: "⚡",
    color: "purple"
  }
];

export default function UsageVisualizations() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-7xl mt-12 mb-20">
      {visualizations.map((v, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
          className="group relative bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 hover:bg-zinc-900 hover:border-zinc-700 transition-all duration-300"
        >
          <div className={`w-12 h-12 rounded-2xl mb-6 flex items-center justify-center text-2xl bg-${v.color}-500/10 text-${v.color}-400 group-hover:scale-110 transition-transform duration-300`}>
            {v.icon}
          </div>
          <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">{v.subtitle}</h4>
          <h3 className="text-xl font-bold text-white mb-4">{v.title}</h3>
          <p className="text-sm text-zinc-400 leading-relaxed">
            {v.description}
          </p>
          
          {/* Subtle Glow Effect */}
          <div className={`absolute -inset-px rounded-3xl bg-gradient-to-br from-${v.color}-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />
        </motion.div>
      ))}
    </div>
  );
}
