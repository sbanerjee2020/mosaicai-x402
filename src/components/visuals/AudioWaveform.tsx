"use client";

import { motion } from "framer-motion";

export default function AudioWaveform() {
  const bars = 12;

  return (
    <div className="relative w-full max-w-[320px] aspect-[3/4] mx-auto flex flex-col items-center justify-center">
        {/* Glass Container */}
        <div className="relative w-full h-48 bg-zinc-900/80 backdrop-blur-xl border border-zinc-700/50 rounded-2xl flex items-center justify-center p-8 overflow-hidden shadow-2xl">
            
            {/* Speaker A Visual */}
            <div className="absolute top-4 left-4 flex gap-2 items-center">
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase">Host A</span>
            </div>

            {/* Bars */}
            <div className="flex items-center gap-1.5 h-full pt-4">
                {[...Array(bars)].map((_, i) => (
                    <motion.div
                        key={`bar-${i}`}
                        animate={{ 
                            height: [20, ((i * 7 + 13) % 60) + 20, 20],
                            backgroundColor: i % 2 === 0 ? "#A855F7" : "#3B82F6" // Purple / Blue mix
                        }}
                        transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            repeatType: "mirror",
                            delay: i * 0.05,
                            ease: "easeInOut"
                        }}
                        className="w-3 rounded-full opacity-80"
                    />
                ))}
            </div>

             {/* Speaker B Visual */}
             <div className="absolute bottom-4 right-4 flex gap-2 items-center">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">Host B</span>
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </div>
        </div>

        {/* Ambient Glows */}
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-purple-500/30 blur-[50px] rounded-full -z-10" />
        <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-blue-500/30 blur-[50px] rounded-full -z-10" />
    </div>
  );
}
