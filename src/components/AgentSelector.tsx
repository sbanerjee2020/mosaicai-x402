
"use client";

import { motion } from "framer-motion";

export type AgentType = 'property' | 'lease';

interface AgentSelectorProps {
    selected: AgentType;
    onSelect: (agent: AgentType) => void;
}

export default function AgentSelector({ selected, onSelect }: AgentSelectorProps) {
    return (
        <div className="flex gap-4 mb-8">
            <button 
                onClick={() => onSelect('property')}
                className={`flex-1 p-6 rounded-2xl border transition-all duration-300 text-left relative overflow-hidden group ${selected === 'property' 
                    ? 'bg-zinc-900 border-mosaic-blue shadow-lg shadow-mosaic-blue/10' 
                    : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'}`}
            >
                <div className="relative z-10">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">
                        🏠
                    </div>
                    <h3 className={`text-lg font-bold mb-1 ${selected === 'property' ? 'text-white' : 'text-zinc-400'}`}>Offering Memorandum</h3>
                    <p className="text-xs text-zinc-500">Generate offering memorandums from brochures instantly.</p>
                </div>
                {selected === 'property' && <motion.div layoutId="highlight" className="absolute inset-0 border-2 border-mosaic-blue rounded-2xl pointer-events-none" />}
            </button>

            <button 
                onClick={() => onSelect('lease')}
                className={`flex-1 p-6 rounded-2xl border transition-all duration-300 text-left relative overflow-hidden group ${selected === 'lease' 
                    ? 'bg-zinc-900 border-mosaic-green shadow-lg shadow-mosaic-green/10' 
                    : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'}`}
            >
                 <div className="relative z-10">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">
                        📄
                    </div>
                    <h3 className={`text-lg font-bold mb-1 ${selected === 'lease' ? 'text-white' : 'text-zinc-400'}`}>Lease Analyzer</h3>
                    <p className="text-xs text-zinc-500">Extract clauses, dates and financial terms from leases.</p>
                </div>
                {selected === 'lease' && <motion.div layoutId="highlight" className="absolute inset-0 border-2 border-mosaic-green rounded-2xl pointer-events-none" />}
            </button>
        </div>
    );
}
