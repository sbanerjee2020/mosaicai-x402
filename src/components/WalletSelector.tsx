"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWallet } from "@/context/WalletContext";

export default function WalletSelector({ onClose }: { onClose: () => void }) {
    const { connect, detectedWallets } = useWallet();
    const [connectingId, setConnectingId] = useState<string | null>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // Focus trap and Esc key support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "Tab") {
                const focusableElements = modalRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                if (!focusableElements) return;
                const firstElement = focusableElements[0] as HTMLElement;
                const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        // Focus first element on mount
        const timer = setTimeout(() => {
            (modalRef.current?.querySelector('button') as HTMLElement)?.focus();
        }, 100);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            clearTimeout(timer);
        };
    }, [onClose]);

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
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div
                ref={modalRef}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-[420px] bg-[#161A21] border border-[#242B38] rounded-[14px] shadow-[0_20px_40px_rgba(0,0,0,0.6)] overflow-hidden"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 id="modal-title" className="text-[20px] font-semibold text-[#FFFFFF] tracking-tight">Connect a Wallet</h2>
                        <button
                            onClick={onClose}
                            className="text-[#9AA4B2] hover:text-[#FFFFFF] text-[14px] font-medium transition-colors"
                        >
                            CLOSE
                        </button>
                    </div>

                    <div className="mb-4">
                        <h3 className="text-[14px] font-medium text-[#9AA4B2] mb-3">Detected Wallets</h3>

                        <div className="space-y-2">
                            {/* EIP-6963 Detected Wallets */}
                            {detectedWallets.length > 0 ? detectedWallets.map((wallet) => (
                                <button
                                    key={wallet.info.uuid}
                                    onClick={() => handleConnect(wallet.info.uuid)}
                                    disabled={connectingId !== null}
                                    className="w-full h-[56px] flex items-center gap-4 px-4 rounded-[10px] bg-[#181D26] hover:bg-[#1E2430] transition-all group relative overflow-hidden text-[#FFFFFF]"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-[#242B38] flex items-center justify-center shrink-0">
                                        <img src={wallet.info.icon} alt="" className="w-5 h-5 object-contain" />
                                    </div>

                                    <span className="font-semibold text-base tracking-tight flex-1 text-left">
                                        {wallet.info.name}
                                    </span>
                                </button>
                            )) : (
                                <p className="text-[#9AA4B2] text-xs italic p-2">No specific wallets detected.</p>
                            )}

                            {/* Legacy Fallback Option */}
                            <h3 className="text-[14px] font-medium text-[#9AA4B2] pt-4 mb-3">Other Options</h3>
                            <button
                                onClick={() => handleConnect(undefined)}
                                disabled={connectingId !== null}
                                className="w-full h-[56px] flex items-center gap-4 px-4 rounded-[10px] bg-[#181D26] hover:bg-[#1E2430] transition-all group relative overflow-hidden text-[#FFFFFF]"
                            >
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#2A3140] to-[#181D26] flex items-center justify-center shrink-0">
                                    <div className="w-4 h-4 bg-white/10 rounded-sm" />
                                </div>
                                <span className="font-semibold text-base tracking-tight flex-1 text-left">
                                    Browser Wallet
                                </span>
                                <span className="text-[10px] text-[#9AA4B2]">(Generic)</span>
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
