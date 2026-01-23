"use client";

import { X, ExternalLink, ChevronDown, ChevronRight, HelpCircle, Wallet, FileText, Mic, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

interface FAQItem {
    id: string;
    question: string;
    answer: React.ReactNode;
    icon?: React.ReactNode;
}

export default function FAQModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [openSection, setOpenSection] = useState<string | null>("metamask");

    const toggleSection = (id: string) => {
        setOpenSection(openSection === id ? null : id);
    };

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

            {/* Modal Content */}
            <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                            <HelpCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Help & Documentation</h2>
                            <p className="text-sm text-zinc-400">Guides to get you started with x402</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    
                    {/* Section 1: MetaMask Setup */}
                    <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => toggleSection('metamask')}
                            className="w-full flex items-center justify-between p-4 hover:bg-zinc-900 transition-colors text-left"
                        >
                            <div className="flex items-center gap-3">
                                <Wallet className="w-5 h-5 text-orange-500" />
                                <span className="font-bold text-zinc-200">How to get started with MetaMask</span>
                            </div>
                            {openSection === 'metamask' ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        </button>
                        
                        <AnimatePresence>
                            {openSection === 'metamask' && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="border-t border-zinc-800"
                                >
                                    <div className="p-4 space-y-4 text-sm text-zinc-400 leading-relaxed">
                                        <p>MetaMask is a crypto wallet & gateway to blockchain apps. Here is how to set it up:</p>
                                        
                                        <ol className="space-y-4 list-decimal list-inside">
                                            <li className="pl-2">
                                                <strong className="text-zinc-200">Download MetaMask</strong>
                                                <div className="mt-1 ml-4 block">
                                                    Go to <Link href="https://metamask.io/download/" target="_blank" className="text-indigo-400 hover:underline inline-flex items-center gap-1">metamask.io/download <ExternalLink className="w-3 h-3"/></Link> and install the extension for your browser (Chrome, Firefox, Brave, or Edge).
                                                </div>
                                            </li>
                                            <li className="pl-2">
                                                <strong className="text-zinc-200">Create a Wallet</strong>
                                                <div className="mt-1 ml-4">
                                                    Click "Create a new wallet". You will be asked to create a strong password. This password unlocks your wallet on this specific device only.
                                                </div>
                                            </li>
                                            <li className="pl-2">
                                                <strong className="text-zinc-200">Secure Your Recovery Phrase (Crucial!)</strong>
                                                <div className="p-3 mt-2 ml-4 bg-orange-500/10 border border-orange-500/20 rounded-lg text-orange-200">
                                                    You will see a 12-word Secret Recovery Phrase. <strong>Write this down on paper and store it somewhere safe.</strong> If you lose this, you lose your funds forever. Never share it with anyone.
                                                </div>
                                            </li>
                                            <li className="pl-2">
                                                <strong className="text-zinc-200">Connect to x402</strong>
                                                <div className="mt-1 ml-4">
                                                    Once setup is complete, click the "Connect Wallet" button in the top right corner of x402. Your MetaMask extension will pop up asking you to approve the connection.
                                                </div>
                                            </li>
                                        </ol>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Section 2: Task Descriptions */}
                    <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => toggleSection('tasks')}
                            className="w-full flex items-center justify-between p-4 hover:bg-zinc-900 transition-colors text-left"
                        >
                            <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-blue-500" />
                                <span className="font-bold text-zinc-200">Description of Tasks</span>
                            </div>
                            {openSection === 'tasks' ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        </button>
                        
                        <AnimatePresence>
                            {openSection === 'tasks' && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="border-t border-zinc-800"
                                >
                                    <div className="p-4 grid gap-4">
                                        <div className="flex gap-4 p-3 rounded-lg hover:bg-zinc-900/50 transition-colors">
                                            <div className="mt-1 w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                                                <ImageIcon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white mb-1">Offering Memorandum</h4>
                                                <p className="text-sm text-zinc-400">
                                                    Upload raw property photos and basic details to generate a comprehensive, professional Offering Memorandum (OM). Our AI structures the data, enhances descriptions, and formats it for investors.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 p-3 rounded-lg hover:bg-zinc-900/50 transition-colors">
                                            <div className="mt-1 w-8 h-8 rounded-lg bg-green-500/20 text-green-400 flex items-center justify-center shrink-0">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white mb-1">Lease Agent</h4>
                                                <p className="text-sm text-zinc-400">
                                                    Simplifies complex lease documents. Upload a PDF lease agreement, and our agent extracts critical dates, financial terms, and clauses into a structured summary for easy analysis.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 p-3 rounded-lg hover:bg-zinc-900/50 transition-colors">
                                            <div className="mt-1 w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                                                <Mic className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white mb-1">Podcast Agent</h4>
                                                <p className="text-sm text-zinc-400">
                                                    Converts written documents into engaging audio content. Upload a report or article, and the agent generates a two-speaker podcast script and audio file discussing the key points.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                </div>
            </motion.div>
        </div>
    );
}
