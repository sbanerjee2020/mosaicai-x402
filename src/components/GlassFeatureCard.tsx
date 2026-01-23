import { ReactNode } from "react";
import { motion } from "framer-motion";

interface GlassFeatureCardProps {
    title: string;
    description: string;
    icon?: ReactNode;
    className?: string;
}

export function GlassFeatureCard({ title, description, icon, className = "" }: GlassFeatureCardProps) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className={`group relative p-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:border-lime-400/30 hover:shadow-[0_0_50px_rgba(204,255,0,0.1)] ${className}`}
        >
            {/* Gradient Blob Background (Subtle) */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-lime-400/5 blur-[80px] rounded-full group-hover:bg-lime-400/10 transition-colors duration-500 pointer-events-none" />

            {/* Icon Area */}
            <div className="mb-6 relative z-10">
                <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-lime-400/50 group-hover:bg-lime-400/20 transition-all duration-300">
                    {icon || <div className="w-6 h-6 bg-lime-400 rounded-sm" />}
                </div>
            </div>

            {/* Content */}
            <div className="relative z-10">
                <h3 className="text-xl font-bold text-white uppercase tracking-wide mb-3 font-satoshi group-hover:text-lime-400 transition-colors">
                    {title}
                </h3>
                <p className="text-white/60 leading-relaxed font-geistmono text-sm">
                    {description}
                </p>
            </div>
            
            {/* Bottom Glow Line */}
             <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-lime-400/0 to-transparent group-hover:via-lime-400/50 transition-all duration-500" />
        </motion.div>
    );
}
