"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface StorySectionProps {
    title: string;
    description: string;
    visual: ReactNode;
    align?: "left" | "right";
    index: number;
}

export default function StorySection({ title, description, visual, align = "left", index }: StorySectionProps) {
    const isLeft = align === 'left';

    return (
        <section className="w-full max-w-6xl mx-auto px-6 py-24 md:py-32 flex flex-col md:flex-row items-center gap-12 md:gap-24">
             {/* Content Side - Order changes based on alignment */}
             <motion.div 
                initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`flex-1 space-y-6 ${isLeft ? 'md:order-1' : 'md:order-2'}`}
             >
                <div className="flex items-center gap-3 mb-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-500 font-mono text-sm font-bold">
                        0{index + 1}
                    </span>
                    <div className="h-px w-12 bg-zinc-800" />
                </div>
                
                <h2 className="text-3xl md:text-5xl font-black text-white leading-[1.1] tracking-tight">
                    {title}
                </h2>
                <p className="text-lg md:text-xl text-zinc-400 font-medium leading-relaxed max-w-md">
                    {description}
                </p>
             </motion.div>

             {/* Visual Side */}
             <motion.div 
                initial={{ opacity: 0, scale: 0.9, rotate: isLeft ? 5 : -5 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                className={`flex-1 w-full flex justify-center ${isLeft ? 'md:order-2' : 'md:order-1'}`}
             >
                <div className="relative group">
                    {/* Glow Effect behind visual */}
                    <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[30px] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    
                    {/* The Visual Component */}
                    {visual}
                </div>
             </motion.div>
        </section>
    );
}
