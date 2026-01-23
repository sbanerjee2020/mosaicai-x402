"use client";

import { motion } from "framer-motion";

export default function ScrollIndicator() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 1 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-20"
    >
      <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Scroll</span>
      <div className="w-5 h-8 border-[1.5px] border-zinc-600 rounded-full flex justify-center pt-1.5 opacity-60">
        <motion.div 
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-0.5 h-1.5 bg-zinc-400 rounded-full"
        />
      </div>
    </motion.div>
  );
}
