"use client";

import { motion } from "framer-motion";
import { Building2, Sparkles } from "lucide-react";

export default function BrochureStack() {
  return (
    <div className="relative w-full max-w-[320px] aspect-[3/4] mx-auto flex items-center justify-center">
      
      {/* Background Card (Wireframe/Data) */}
      <motion.div 
        animate={{ rotate: -6, y: -10 }}
        transition={{ duration: 4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        className="absolute w-48 h-64 bg-zinc-800 border border-zinc-700 rounded-xl p-4 opacity-70 scale-95 origin-bottom-right"
      >
        <div className="w-full h-24 bg-zinc-700/50 rounded-lg mb-4" />
        <div className="space-y-2">
            <div className="w-20 h-2 bg-zinc-600 rounded-full" />
            <div className="w-full h-1.5 bg-zinc-600/50 rounded-full" />
            <div className="w-ful h-1.5 bg-zinc-600/50 rounded-full" />
        </div>
      </motion.div>

      {/* Foreground Card (The Brochure) */}
      <motion.div 
        animate={{ rotate: 3, y: 10 }}
        transition={{ duration: 4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut", delay: 0.5 }}
        className="relative w-52 h-72 bg-gradient-to-br from-zinc-900 to-black border border-zinc-700/50 rounded-xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Cover Image Placeholder */}
        <div className="h-40 bg-gradient-to-br from-blue-900/50 to-purple-900/50 relative">
             <div className="absolute inset-0 flex items-center justify-center">
                <Building2 className="text-white/20 w-16 h-16" />
             </div>
             {/* Shine Effect */}
             <motion.div 
                animate={{ x: ["0%", "200%"] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
             />
        </div>

        <div className="flex-1 p-5 relative">
            <div className="flex justify-between items-start mb-2">
                <div className="w-24 h-3 bg-zinc-700 rounded-sm" />
                <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Sparkles size={12} className="text-blue-400" />
                </div>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full mb-1.5" />
            <div className="w-2/3 h-1.5 bg-zinc-800 rounded-full mb-4" />
            
            <div className="mt-auto flex gap-2">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700" />
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700" />
            </div>
        </div>
      </motion.div>
    </div>
  );
}
