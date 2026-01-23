"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface FeatureBlockProps {
    title: string;
    description: string;
    visual: ReactNode;
    tags: string[];
    align?: "left" | "right";
}

export default function FeatureBlock({ title, description, visual, tags, align = "left" }: FeatureBlockProps) {
    return (
        <section className="w-full py-24 border-t border-white/5 first:border-t-0">
             <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
                
                {/* Text Side */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-20%" }}
                    transition={{ duration: 0.8 }}
                    className={`flex-1 space-y-8 ${align === 'right' ? 'lg:order-2' : 'lg:order-1'}`}
                >
                    <div>
                        <h2 className="text-4xl lg:text-5xl font-bold mb-6 tracking-tight text-white">{title}</h2>
                        <p className="text-lg text-zinc-400 leading-relaxed font-medium max-w-lg">
                            {description}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {tags.map((tag, i) => (
                            <span key={i} className="px-3 py-1 bg-zinc-900 border border-white/10 rounded-full text-xs font-mono text-zinc-500 uppercase tracking-wider">
                                {tag}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* Visual Side */}
                <motion.div 
                     initial={{ opacity: 0, scale: 0.95 }}
                     whileInView={{ opacity: 1, scale: 1 }}
                     viewport={{ once: true, margin: "-20%" }}
                     transition={{ duration: 0.8, delay: 0.2 }}
                     className={`flex-1 w-full ${align === 'right' ? 'lg:order-1' : 'lg:order-2'}`}
                >
                    <div className="relative w-full aspect-[4/3] bg-zinc-900/20 rounded-3xl overflow-hidden border border-white/5 flex items-center justify-center">
                         {/* Grid Background */}
                         <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
                         
                         {/* The Visual */}
                         <div className="relative z-10 scale-125">
                            {visual}
                         </div>
                    </div>
                </motion.div>

             </div>
        </section>
    );
}
