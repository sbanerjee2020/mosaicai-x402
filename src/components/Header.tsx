import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useWallet } from "@/context/WalletContext";
import NetworkSelector from "@/components/NetworkSelector";
import WalletSelector from "@/components/WalletSelector";

// ... NETWORKS definition can be removed if not used elsewhere, or kept. 
// Actually NetworkSelector handles display now.
// But let's keep the existing imports.

export default function Header({ showNav = true, showLogo = true, className = "" }: { showNav?: boolean, showLogo?: boolean, className?: string }) {
    const { address, chainId, isConnected, connect, disconnect, credits } = useWallet();
    const [showWalletSelector, setShowWalletSelector] = useState(false);

    const formatAddress = (addr: string) => {
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    return (
        <header className={`${className} ${showLogo ? 'absolute top-0 left-0 w-full' : 'relative'} z-50 px-6 py-4 flex justify-between items-center bg-transparent`}>
            {/* Logo area */}
            {showLogo ? (
                <Link href="/" className="relative w-40 h-10 hover:opacity-80 transition-opacity">
                    <Image src="/logo-dark.png" alt="Mosaic AI" fill className="object-contain" priority />
                </Link>
            ) : <div />}

            {/* Navigation */}
            {showNav && (
                <nav className="hidden md:flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
                    <Link href="/" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Agents</Link>
                    <Link href="/pricing" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Pricing</Link>
                    <Link href="/vault" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Vault</Link>
                    <Link href="#" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Docs</Link>
                </nav>
            )}

            {/* Right side: Network & Wallet */}
            <div className="flex items-center gap-4">
                <NetworkSelector />

                {isConnected ? (
                    <div className="relative">
                        <button 
                            onClick={() => setShowWalletSelector(!showWalletSelector)}
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono text-sm hover:bg-zinc-800 transition-all shadow-lg hover:border-zinc-500"
                        >
                            <div className="flex flex-col items-end mr-2">
                                <span className="text-xs text-zinc-400 font-medium">{credits} Credits</span>
                            </div>
                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 ring-2 ring-zinc-950" />
                            {address ? formatAddress(address) : ""}
                        </button>

                        <AnimatePresence>
                            {showWalletSelector && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute top-full right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50 py-1"
                                >
                                    <div className="px-4 py-3 border-b border-zinc-800">
                                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">Connected</p>
                                        <p className="text-xs text-zinc-300 font-mono truncate">{address}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            disconnect();
                                            setShowWalletSelector(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-zinc-800 transition-colors flex items-center gap-2"
                                    >
                                        <span className="w-2 h-2 rounded-full bg-red-500" />
                                        Disconnect
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ) : (
                    <>
                        <button 
                            onClick={() => setShowWalletSelector(true)}
                            className="px-6 py-2 rounded-full bg-white text-zinc-950 font-bold text-sm tracking-tight hover:bg-zinc-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95"
                        >
                            Connect Wallet
                        </button>
                        <AnimatePresence>
                            {showWalletSelector && !isConnected && <WalletSelector onClose={() => setShowWalletSelector(false)} />}
                        </AnimatePresence>
                    </>
                )}
            </div>
        </header>
    );
}
