"use client";

import { X, ExternalLink, FileText, Image as ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Image from "next/image";

interface FileViewerPanelProps {
    isOpen: boolean;
    onClose: () => void;
    files?: string[];
    title?: string;
}

export default function FileViewerPanel({ isOpen, onClose, files = [], title = "Source Documents" }: FileViewerPanelProps) {
    const [activeFileIndex, setActiveFileIndex] = useState(0);

    if (!files || files.length === 0) return null;

    const activeFile = files[activeFileIndex];
    if (!activeFile) return null;

    const isImage = activeFile.match(/\.(jpeg|jpg|gif|png|webp|heic)$/i) != null;
    const isOffice = activeFile.match(/\.(doc|docx|xls|xlsx|ppt|pptx)$/i) != null;
    const isPdf = activeFile.match(/\.pdf$/i) != null;
    const isLocal = activeFile.startsWith('/');

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 30, stiffness: 300 }}
                    className="fixed top-0 right-0 bottom-0 w-full md:w-[50vw] lg:w-[45vw] bg-zinc-900 border-l border-zinc-800 shadow-2xl z-[100] flex flex-col"
                >
                        {/* Header */}
                        <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur">
                            <div>
                                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-zinc-400" />
                                    {title}
                                </h3>
                                <p className="text-xs text-zinc-500">
                                    File {activeFileIndex + 1} of {files.length}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <a 
                                    href={activeFile} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                                    title="Open in new tab"
                                >
                                    <ExternalLink className="w-5 h-5" />
                                </a>
                                <button 
                                    onClick={onClose}
                                    className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* File Navigation (if multiple) */}
                        {files.length > 1 && (
                            <div className="flex items-center justify-between px-4 py-2 bg-zinc-950/50 border-b border-zinc-800">
                                <button 
                                    onClick={() => setActiveFileIndex(i => Math.max(0, i - 1))}
                                    disabled={activeFileIndex === 0}
                                    className="p-1 rounded hover:bg-zinc-800 disabled:opacity-30"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <div className="flex gap-2 overflow-x-auto px-2">
                                    {files.map((f, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActiveFileIndex(i)}
                                            className={`w-2 h-2 rounded-full transition-all ${i === activeFileIndex ? 'bg-blue-500 w-4' : 'bg-zinc-700 hover:bg-zinc-600'}`}
                                        />
                                    ))}
                                </div>
                                <button 
                                    onClick={() => setActiveFileIndex(i => Math.min(files.length - 1, i + 1))}
                                    disabled={activeFileIndex === files.length - 1}
                                    className="p-1 rounded hover:bg-zinc-800 disabled:opacity-30"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        )}

                        {/* Content Viewer */}
                        <div className="flex-1 bg-zinc-950 overflow-hidden relative flex items-center justify-center p-4">
                            {isImage ? (
                                <div className="relative w-full h-full">
                                    <Image 
                                        src={activeFile} 
                                        alt="Document Preview" 
                                        fill 
                                        className="object-contain" 
                                    />
                                </div>
                            ) : isOffice ? (
                                isLocal ? (
                                    <div className="flex flex-col items-center justify-center h-full text-zinc-400 gap-4 p-8 text-center animate-in fade-in zoom-in-95 duration-300">
                                        <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-2 border border-zinc-800 shadow-xl">
                                            <FileText className="w-10 h-10 opacity-30" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-lg mb-2">Preview Unavailable Locally</h3>
                                            <p className="text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
                                                Office documents cannot be previewed when running on localhost. Please download the file to view it.
                                            </p>
                                        </div>
                                        <a 
                                            href={activeFile} 
                                            download
                                            className="px-8 py-3 bg-white text-black rounded-full font-bold text-sm hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5 mt-4"
                                        >
                                            Download File
                                        </a>
                                    </div>
                                ) : (
                                    <iframe 
                                        src={`https://docs.google.com/gview?url=${encodeURIComponent(activeFile)}&embedded=true`} 
                                        className="w-full h-full border-none rounded-lg bg-white"
                                        title="Office Preview"
                                    />
                                )
                            ) : isPdf ? (
                                <iframe 
                                    src={activeFile} 
                                    className="w-full h-full border-none rounded-lg bg-white"
                                    title="PDF Viewer"
                                />
                            ) : (
                                // Fallback for unknown types - prevent recursive website loading
                                <div className="flex flex-col items-center justify-center h-full text-zinc-400 gap-4 p-8 text-center animate-in fade-in zoom-in-95 duration-300">
                                    <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-2 border border-zinc-800 shadow-xl">
                                        <FileText className="w-10 h-10 opacity-30" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-lg mb-2">Unsupported Preview</h3>
                                        <p className="text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
                                            This file type cannot be previewed directly. Please download it to view.
                                        </p>
                                    </div>
                                    <a 
                                        href={activeFile} 
                                        download
                                        className="px-8 py-3 bg-white text-black rounded-full font-bold text-sm hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5 mt-4"
                                    >
                                        Download File
                                    </a>
                                </div>
                            )}
                        </div>
                    </motion.div>
            )}
        </AnimatePresence>
    );
}
