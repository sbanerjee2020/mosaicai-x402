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
    { id: "84532", name: "Base Sepolia", group: "testnet", color: "from-blue-500/20 to-cyan-500/20", textColor: "text-cyan-200" },
    { id: "421614", name: "Arbitrum Sepolia", group: "testnet", color: "from-blue-800/20 to-indigo-800/20", textColor: "text-blue-200" },
    { id: "11155420", name: "OP Sepolia", group: "testnet", color: "from-red-600/20 to-red-400/20", textColor: "text-red-200" },
    { id: "1301", name: "Unichain Sepolia", group: "testnet", color: "from-pink-500/20 to-rose-500/20", textColor: "text-pink-200" },
    { id: "763373", name: "Ink Sepolia", group: "testnet", color: "from-purple-600/20 to-violet-600/20", textColor: "text-purple-200" },
    { id: "1946", name: "Soneium Minato", group: "testnet", color: "from-blue-400/20 to-teal-400/20", textColor: "text-teal-200" },
    { id: "43113", name: "Avalanche Fuji", group: "testnet", color: "from-red-500/20 to-orange-500/20", textColor: "text-red-200" },
    { id: "4801", name: "World Chain Sepolia", group: "testnet", color: "from-green-500/20 to-emerald-500/20", textColor: "text-green-200" },
    { id: "919", name: "Mode Sepolia", group: "testnet", color: "from-yellow-500/20 to-amber-500/20", textColor: "text-yellow-200" },
    { id: "999999999", name: "Zora Sepolia", group: "testnet", color: "from-sky-500/20 to-cyan-500/20", textColor: "text-sky-200" },
    { id: "4202", name: "Lisk Sepolia", group: "testnet", color: "from-blue-300/20 to-blue-200/20", textColor: "text-blue-200" },
    { id: "1740", name: "Metal L2 Testnet", group: "testnet", color: "from-zinc-500/20 to-gray-500/20", textColor: "text-zinc-200" },
    { id: "4460", name: "Orderly Sepolia", group: "testnet", color: "from-violet-500/20 to-purple-500/20", textColor: "text-violet-200" },
    { id: "9899", name: "Arena Z Sepolia", group: "testnet", color: "from-orange-600/20 to-red-600/20", textColor: "text-orange-200" },
    { id: "11011", name: "Shape Sepolia", group: "testnet", color: "from-pink-600/20 to-purple-600/20", textColor: "text-pink-200" },
    { id: "28882", name: "Boba Sepolia", group: "testnet", color: "from-green-400/20 to-teal-400/20", textColor: "text-green-200" },
    { id: "59141", name: "Linea Sepolia", group: "testnet", color: "from-neutral-200/20 to-white/20", textColor: "text-white" },
    { id: "11142220", name: "Celo Sepolia", group: "testnet", color: "from-lime-400/20 to-green-400/20", textColor: "text-lime-200" },
    { id: "20241133", name: "Swan Proxima", group: "testnet", color: "from-blue-700/20 to-indigo-700/20", textColor: "text-blue-200" },
    { id: "28122024", name: "Ancient 8 Testnet", group: "testnet", color: "from-orange-400/20 to-yellow-400/20", textColor: "text-orange-200" },
    { id: "111557560", name: "Cyber Testnet", group: "testnet", color: "from-cyan-400/20 to-blue-400/20", textColor: "text-cyan-200" },
    { id: "53302", name: "Superseed Sepolia", group: "testnet", color: "from-fuchsia-500/20 to-pink-500/20", textColor: "text-fuchsia-200" }
];

export default function NetworkSelector() {
    const { chainId, switchNetwork, isConnected } = useWallet();
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);

    const activeNetwork = SUPPORTED_NETWORKS.find(n => n.id === chainId) || { 
        id: "unknown",
        name: "Unknown Network", 
        group: "unknown",
        color: "from-gray-700/20 to-gray-600/20",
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
                <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${activeNetwork.color}`} />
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
                                        {/* Group by Mainnet/Testnet only if search is empty to keep structure, 
                                            or just show flat list layout if searching involves mixed results. 
                                            Let's stick to simple filtered grid. */}
                                        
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
                                                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${network.color} shrink-0`} />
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
