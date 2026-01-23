"use client";

import { motion } from "framer-motion";
import { FileText, Mic, Building2, Zap, Brain } from "lucide-react";

export default function HeroNetwork() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* Central Glow (The "Core") - Dimmed for legibility */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 blur-[120px] rounded-full" />

      {/* Agent 1: Far Top Left */}
      <motion.div
        initial={{ opacity: 0, x: -100, y: 50 }}
        animate={{ opacity: 1, x: 0, y: [0, -15, 0] }}
        transition={{ 
            opacity: { duration: 1 }, 
            x: { duration: 1 },
            y: { duration: 4, repeat: Infinity, ease: "easeInOut" } 
        }}
        className="absolute top-[8%] left-[5%] hidden lg:block"
      >
        <div className="relative group">
            <div className="absolute inset-0 bg-teal-400/10 blur-xl rounded-full opacity-50" />
            <div className="relative w-14 h-14 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-center justify-center">
                <FileText className="text-teal-400/80 w-6 h-6" />
            </div>
        </div>
      </motion.div>

      {/* Agent 2: Top Right (Clear of text) */}
      <motion.div
        initial={{ opacity: 0, x: 100, y: -50 }}
        animate={{ opacity: 1, x: 0, y: [0, 15, 0] }}
        transition={{ 
            opacity: { duration: 1 }, 
            x: { duration: 1 },
            y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 } 
        }}
        className="absolute top-[12%] right-[5%] hidden lg:block"
      >
        <div className="relative">
            <div className="absolute inset-0 bg-purple-500/10 blur-xl rounded-full opacity-50" />
            <div className="relative w-14 h-14 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-center justify-center">
                <Mic className="text-purple-400/80 w-6 h-6" />
            </div>
        </div>
      </motion.div>

       {/* Agent 3: Bottom Left */}
       <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="absolute bottom-[10%] left-[8%] hidden lg:block"
      >
        <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="relative"
        >
            <div className="absolute inset-0 bg-blue-500/10 blur-xl rounded-full opacity-50" />
            <div className="relative w-14 h-14 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-center justify-center">
                <Building2 className="text-blue-400/80 w-6 h-6" />
            </div>
        </motion.div>
      </motion.div>

      {/* Floating Particles */}
      {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white/20 rounded-full w-1 h-1"
            initial={{ 
                x: ((i * 37) % 100) - 50 + 'vw', 
                y: ((i * 53) % 100) - 50 + 'vh',
                opacity: 0 
            }}
            animate={{ 
                y: [0, -100], 
                opacity: [0, 0.5, 0] 
            }}
            transition={{ 
                duration: ((i % 3) + 5), 
                repeat: Infinity, 
                delay: i * 0.5 
            }}
            style={{ 
                left: `${(i * 17) % 100}%`, 
                top: `${(i * 23) % 100}%` 
            }}
          />
      ))}
    </div>
  );
}
