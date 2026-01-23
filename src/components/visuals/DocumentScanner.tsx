"use client";

import { motion } from "framer-motion";
import { FileText, Search, CheckCircle } from "lucide-react";

export default function DocumentScanner() {
  return (
    <div className="relative w-full max-w-[320px] aspect-[3/4] mx-auto perspective-[1000px]">
      {/* The Document Card */}
      <motion.div 
        initial={{ rotateX: 10, rotateY: -10 }}
        whileHover={{ rotateX: 0, rotateY: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="relative w-full h-full bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/50"
      >
        {/* Document Header */}
        <div className="h-12 border-b border-zinc-800 bg-zinc-900/50 flex items-center px-4 gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <FileText size={16} />
            </div>
            <div className="space-y-1">
                <div className="w-24 h-2 bg-zinc-800 rounded-full" />
                <div className="w-16 h-1.5 bg-zinc-800/60 rounded-full" />
            </div>
        </div>

        {/* Document Body (Skeleton Text) */}
        <div className="p-6 space-y-4">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                    <motion.div 
                        initial={{ opacity: 0.3 }}
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 2, delay: i * 0.1, repeat: Infinity }}
                        className="w-full h-2 bg-zinc-800 rounded-full" 
                        style={{ width: `${[60, 80, 70, 90, 65, 75][i % 6]}%` }}
                    />
                    <div className="w-full h-2 bg-zinc-800/30 rounded-full" style={{ width: `${[40, 50, 45, 60, 35, 55][i % 6]}%` }} />
                </div>
            ))}
        </div>

        {/* Highlighted Extraction Data (Floating over) */}
        <div className="absolute top-24 right-4 space-y-2">
            <motion.div 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2"
            >
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-mono text-indigo-300">Term: 10 Years</span>
            </motion.div>
            
            <motion.div 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.0, duration: 0.5 }}
                className="bg-green-500/10 border border-green-500/20 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2"
            >
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[10px] font-mono text-green-300">Rate: $45.00/sf</span>
            </motion.div>
        </div>

        {/* Scanning Beam */}
        <motion.div
            initial={{ top: "0%" }}
            animate={{ top: "100%" }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-16 bg-gradient-to-b from-indigo-500/0 via-indigo-500/20 to-indigo-500/0 border-b border-indigo-500/50 backdrop-blur-[1px] z-10 pointer-events-none"
        />
        
      </motion.div>

      {/* Background Glow */}
      <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] -z-10 rounded-full opacity-40 animate-pulse" />
    </div>
  );
}
