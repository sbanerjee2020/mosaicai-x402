"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWallet } from "@/context/WalletContext";

// Extensive Network List
// Using a generic gradient for missing icons to maintain premium feel
const SUPPORTED_NETWORKS = [
    // Mainnets
    { id: "1", name: "Ethereum Mainnet", group: "mainnet", color: "from-blue-500/20 to-purple-500/20", textColor: "text-zinc-200" },
    { id: "8453", name: "Base", group: "mainnet", color: "from-blue-600/20 to-blue-400/20", textColor: "text-blue-200" },

    // Testnets (Sepolia & L2s)
    { id: "11155111", name: "Sepolia", group: "testnet", color: "from-indigo-500/20 to-purple-500/20", textColor: "text-indigo-200" },
    { id: "84532", name: "Base Sepolia", group: "testnet", color: "from-blue-500/20 to-cyan-500/20", textColor: "text-cyan-200" }
];

const EthLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="16" className="fill-slate-200 dark:fill-[#627EEA]" />
        <path d="M16.498 4v8.87l7.497 3.35z" fill="#C0CBF6" fillOpacity=".536"/>
        <path d="M16.498 4L9 16.22l7.498-3.35z" fill="#C0CBF6" fillOpacity=".45"/>
        <path d="M16.498 21.968v6.027L24 17.316z" fill="#C0CBF6" fillOpacity=".45"/>
        <path d="M16.498 27.995v-6.028L9 17.316z" fill="#C0CBF6" fillOpacity=".536"/>
        <path d="M16.498 20.573l7.497-4.353-7.497-3.348z" fill="#FEFEFE"/>
        <path d="M9 16.22l7.498 4.353v-7.701z" fill="#FEFEFE"/>
    </svg>
);

const BaseLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="16" fill="#0052FF"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M21.5 16C21.5 19.0376 19.0376 21.5 16 21.5C12.9624 21.5 10.5 19.0376 10.5 16C10.5 12.9624 12.9624 10.5 16 10.5C19.0376 10.5 21.5 12.9624 21.5 16ZM24.5 16C24.5 20.6944 20.6944 24.5 16 24.5C11.3056 24.5 7.5 20.6944 7.5 16C7.5 11.3056 11.3056 7.5 16 7.5C20.6944 7.5 24.5 11.3056 24.5 16Z" fill="white"/>
        <rect x="20" y="8" width="5" height="5" fill="white" />
    </svg>
);

export default function NetworkSelector() {
    const { chainId, switchNetwork, isConnected } = useWallet();
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);

    const getNetworkLogo = (id: string) => {
        if (id === "1" || id === "11155111") return <EthLogo className="w-full h-full" />;
        if (id === "8453" || id === "84532") return <BaseLogo className="w-full h-full" />;
        return <div className="w-full h-full rounded-full bg-zinc-800" />;
    };

    const activeNetwork = SUPPORTED_NETWORKS.find(n => n.id === chainId) || { 
        id: "unknown",
        name: "Unknown Network", 
        group: "unknown",
        textColor: "text-zinc-500"
    };

    // Keyboard Shortcut (Cmd+K)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setIsOpen(true);
                setTimeout(() => searchInputRef.current?.focus(), 100);
            }
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const filteredNetworks = SUPPORTED_NETWORKS.filter(n => 
        n.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleNetworkSelect = async (networkId: string) => {
        if (networkId === chainId) {
            setIsOpen(false);
            return;
        }
        
        try {
            await switchNetwork(networkId);
            setIsOpen(false);
            setSearchQuery("");
        } catch (e) {
            console.error("Failed to switch:", e);
        }
    };

    if (!isConnected) return null;

    return (
        <div className="relative z-50">
            {/* Trigger Button */}
            <button 
                onClick={() => { setIsOpen(!isOpen); if (!isOpen) setTimeout(() => searchInputRef.current?.focus(), 100); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-xs font-medium text-zinc-300 hover:text-white group"
            >
                <div className="w-4 h-4 shrink-0">
                    {getNetworkLogo(activeNetwork.id)}
                </div>
                <span>{activeNetwork.name}</span>
                <span className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>▼</span>
            </button>

            {/* Modal */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                        />
                        
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            className="absolute top-12 right-0 w-[420px] bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[600px]"
                        >
                            {/* Header & Search */}
                            <div className="p-4 border-b border-zinc-800">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-white">Select Network</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-zinc-500 font-mono border border-zinc-800 px-1.5 py-0.5 rounded">⌘K</span>
                                        <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-white transition-colors">✕</button>
                                    </div>
                                </div>
                                <input 
                                    ref={searchInputRef}
                                    type="text" 
                                    placeholder="Find a network..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all"
                                />
                            </div>

                            {/* Scrollable List */}
                            <div className="overflow-y-auto p-4 custom-scrollbar flex-1">
                                {filteredNetworks.length === 0 ? (
                                    <div className="text-center py-8 text-zinc-500 text-sm">No networks found</div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-2">
                                            {filteredNetworks.map(network => (
                                                <button
                                                    key={network.id}
                                                    onClick={() => handleNetworkSelect(network.id)}
                                                    className={`
                                                        relative group p-3 rounded-xl border transition-all text-left flex items-center gap-3
                                                        ${network.id === chainId 
                                                            ? "bg-zinc-900 border-zinc-700 shadow-inner" 
                                                            : "bg-transparent border-transparent hover:bg-zinc-900 hover:border-zinc-800"}
                                                    `}
                                                >
                                                    <div className="w-8 h-8 shrink-0">
                                                        {getNetworkLogo(network.id)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className={`font-bold text-xs truncate ${network.textColor}`}>{network.name}</p>
                                                        {network.group === "testnet" && <p className="text-[9px] text-zinc-600 font-mono uppercase">Testnet</p>}
                                                    </div>
                                                    {network.id === chainId && (
                                                        <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
