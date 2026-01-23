"use client";

import { Wallet, HelpCircle, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ConnectActionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: () => void;
    onViewInstructions: () => void;
}

export default function ConnectActionModal({ isOpen, onClose, onConnect, onViewInstructions }: ConnectActionModalProps) {
    if (!isOpen) return null;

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
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden p-6 text-center"
            >
                <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Wallet className="w-8 h-8 text-blue-500" />
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-2">Wallet Connection Required</h2>
                <p className="text-zinc-400 mb-8 leading-relaxed">
                    To access the AI Workspace and manage your agents, you need to connect your Ethereum wallet first.
                </p>

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={() => {
                            onConnect();
                            onClose();
                        }}
                        className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 group"
                    >
                        <Wallet className="w-5 h-5" />
                        Connect Wallet
                        <ChevronRight className="w-4 h-4 ml-1 opacity-50 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                        onClick={() => {
                            onViewInstructions();
                            onClose();
                        }}
                        className="w-full py-4 bg-zinc-800 border border-zinc-700 text-white font-bold rounded-xl hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2"
                    >
                        <HelpCircle className="w-5 h-5" />
                        How to Setup?
                    </button>
                </div>

                <button 
                    onClick={onClose}
                    className="mt-6 text-xs text-zinc-500 hover:text-zinc-300 font-medium tracking-wide uppercase"
                >
                    Cancel
                </button>
            </motion.div>
        </div>
    );
}
