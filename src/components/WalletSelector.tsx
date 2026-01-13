"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWallet } from "@/context/WalletContext";

export default function WalletSelector({ onClose }: { onClose: () => void }) {
    // Now we get detected wallets from context
    const { connect, detectedWallets } = useWallet();
    const [connectingId, setConnectingId] = useState<string | null>(null);

    const handleConnect = async (walletUuid?: string) => {
        setConnectingId(walletUuid || "default");
        try {
            await connect(walletUuid); 
            onClose();
        } catch (error) {
            console.error("Connection failed", error);
        } finally {
            setConnectingId(null);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-sm bg-[#1A1A1A] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
            >
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-white tracking-tight">Connect a Wallet</h2>
                        <button 
                            onClick={onClose}
                            className="p-1 px-3 text-zinc-500 hover:text-white bg-zinc-900 rounded-full text-xs font-bold transition-colors"
                        >
                            CLOSE
                        </button>
                    </div>

                    <div className="mb-4">
                        <h3 className="text-sm font-medium text-zinc-500 mb-3">Detected Wallets</h3>
                        
                        <div className="space-y-2">
                            {/* EIP-6963 Detected Wallets */}
                            {detectedWallets.length > 0 ? detectedWallets.map((wallet) => (
                                <button
                                    key={wallet.info.uuid}
                                    onClick={() => handleConnect(wallet.info.uuid)}
                                    disabled={connectingId !== null}
                                    className="w-full flex items-center gap-4 p-4 rounded-xl bg-zinc-900 hover:bg-white hover:text-black transition-all group relative overflow-hidden"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0 shadow-lg group-hover:shadow-none transition-shadow">
                                         {/* Use the provided icon from EIP-6963 */}
                                         <img src={wallet.info.icon} alt={wallet.info.name} className="w-6 h-6 object-contain" />
                                    </div>

                                    <span className="font-bold text-lg tracking-tight flex-1 text-left group-hover:text-black transition-colors">
                                        {wallet.info.name}
                                    </span>
                                </button>
                            )) : (
                                <p className="text-zinc-600 text-xs italic p-2">No specific wallets detected via EIP-6963.</p>
                            )}

                            {/* Legacy Fallback Option */}
                            <h3 className="text-sm font-medium text-zinc-500 pt-4 mb-3">Other Options</h3>
                            <button
                                onClick={() => handleConnect(undefined)} // Undefined triggers generic window.ethereum
                                disabled={connectingId !== null}
                                className="w-full flex items-center gap-4 p-4 rounded-xl bg-zinc-900 hover:bg-white hover:text-black transition-all group relative overflow-hidden"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center shrink-0 shadow-lg">
                                     <div className="w-5 h-5 bg-white/20 rounded-md" />
                                </div>
                                <span className="font-bold text-lg tracking-tight flex-1 text-left group-hover:text-black transition-colors">
                                    Browser Wallet
                                </span>
                                <span className="text-[10px] text-zinc-500 group-hover:text-zinc-800">(Generic)</span>
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
