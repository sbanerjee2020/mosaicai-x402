"use client";

import { motion } from "framer-motion";

export default function WorkflowVisualizer({ status }: { status: "negotiating" | "paying" | "verified" | "delivering" }) {
  // Animation states
  const variants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="w-full py-8 text-center relative overflow-hidden bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 mb-6 transition-colors">
      
      {/* Background Pulse */}
      {status === "paying" && (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.1, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-blue-500/10 pointer-events-none"
        />
      )}

      <div className="flex justify-center items-center gap-16 relative z-10">
        
        {/* User Agent */}
        <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 flex items-center justify-center relative shadow-sm transition-colors">
                <span className="text-2xl">👤</span>
                {status === "paying" && (
                    <motion.div 
                        initial={{ scale: 1 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ repeat: Infinity }}
                        className="absolute inset-0 border border-blue-500 rounded-full"
                    />
                )}
            </div>
            <span className="text-xs font-bold font-mono text-zinc-600 dark:text-zinc-500 uppercase tracking-widest">Your Agent</span>
        </div>

        {/* Connection Line */}
        <div className="flex-1 h-0.5 bg-zinc-200 dark:bg-zinc-800 relative max-w-[200px] transition-colors">
            {/* Moving Packet */}
            {(status === "paying" || status === "delivering") && (
                <motion.div 
                    className={`w-3 h-3 rounded-full absolute -top-1.5 ${status === "paying" ? "bg-blue-600 dark:bg-blue-500 shadow-[0_0_10px_#3b82f6]" : "bg-green-600 dark:bg-green-500 shadow-[0_0_10px_#22c55e]"}`}
                    initial={{ left: status === "paying" ? "0%" : "100%" }}
                    animate={{ left: status === "paying" ? "100%" : "0%" }}
                    transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
                />
            )}
        </div>

        {/* Service Agent */}
        <div className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center relative shadow-sm transition-all duration-500 ${status === "verified" ? "bg-green-100 dark:bg-green-900/20 border-green-500" : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"}`}>
                <span className="text-2xl">🤖</span>
            </div>
            <span className="text-xs font-bold font-mono text-zinc-600 dark:text-zinc-500 uppercase tracking-widest">Service Agent</span>
        </div>

      </div>

      <div className="mt-6 h-6">
        <motion.p 
            key={status}
            initial="hidden" animate="visible" exit="hidden" variants={variants}
            className="text-sm font-medium text-blue-400"
        >
            {status === "negotiating" && "Requesting Quote..."}
            {status === "paying" && "Sending Agentic Payment..."}
            {status === "verified" && "Payment Verified on Chain"}
            {status === "delivering" && "Delivering Intelligence..."}
        </motion.p>
      </div>
    </div>
  );
}
