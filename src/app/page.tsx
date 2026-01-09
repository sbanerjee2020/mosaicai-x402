"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PaymentModal from "@/components/PaymentModal";
import MicrositePreview from "@/components/MicrositePreview";


import MicrositeList from "@/components/MicrositeList";


import UsageVisualizations from "@/components/UsageVisualizations";
import AgentSelector, { AgentType } from "@/components/AgentSelector";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const [view, setView] = useState<"landing" | "discovering" | "main">("landing");
  const [selectedAgent, setSelectedAgent] = useState<AgentType>('property');
  const [files, setFiles] = useState<File[]>([]); 
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "processing" | "success" | "error">("idle");
  const [loadingMessage, setLoadingMessage] = useState("Initializing Agent...");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentPrice, setPaymentPrice] = useState("0.00");
  const [micrositeUrl, setMicrositeUrl] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'main') {
      setView('main');
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles(Array.from(e.dataTransfer.files));
      setUploadStatus("idle");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(Array.from(e.target.files));
      setUploadStatus("idle");
    }
  };

  const simulateProgress = () => {
      const messages = selectedAgent === 'property' 
      ? [
          "Reading Document Structure...", 
          "Identifying Property Details...", 
          "Extracting Investment Highlights...", 
          "Generating Microsite..."
        ]
      : [
          "Analyzing Lease Clauses...", 
          "Extracting Critical Dates...", 
          "Verifying Financial Terms...", 
          "Structuring Lease Abstract..."
        ];

      let i = 0;
      setLoadingMessage(messages[0]);
      const interval = setInterval(() => {
          i++;
          if (i < messages.length) {
              setLoadingMessage(messages[i]);
          } else {
              clearInterval(interval);
          }
      }, 5000); // Change message every 2s
      return interval;
  };

  const uploadFiles = async (paymentToken?: string) => {
    if (files.length === 0) return;

    setUploadStatus("uploading");
    const progressInterval = simulateProgress();
    
    const formData = new FormData();
    files.forEach(file => {
        formData.append("file", file);
    });
    formData.append("agentType", selectedAgent);

    try {
      const headers: Record<string, string> = {};
      if (paymentToken) {
        headers["Authorization"] = `x402 ${paymentToken}`;
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        headers,
        body: formData,
      });

      if (res.status === 402) {
        clearInterval(progressInterval);
        setUploadStatus("idle");
        const authHeader = res.headers.get("WWW-Authenticate");
        const priceMatch = authHeader?.match(/price="([^"]+)"/);
        const price = priceMatch ? priceMatch[1] : "1.00";
        setPaymentPrice(price);
        setShowPayment(true);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        clearInterval(progressInterval);
        setUploadStatus("success");
        setMicrositeUrl(data.micrositeUrl);
        setRefreshTrigger(prev => prev + 1); 
      } else {
        clearInterval(progressInterval);
        setUploadStatus("error");
        setLoadingMessage("Analysis Failed. Please try again.");
      }
    } catch (e) {
      console.error(e);
      setUploadStatus("error");
      setLoadingMessage("Network Error. Please try again.");
    }
  };

  const handleAnalyze = () => {
      uploadFiles();
  };

  const handlePaymentSuccess = (token: string) => {
    setShowPayment(false);
    uploadFiles(token);
  };

  const handleExplore = () => {
      setView("discovering");
      setLoadingMessage("Connecting to x402 Protocol...");
      
      const discoveryMessages = [
          "Connecting to x402 Protocol...",
          "Initializing Intelligence Layer...",
          "Fetching Licensed Agents...",
          "Decrypting Agent Capabilities..."
      ];

      let i = 0;
      const interval = setInterval(() => {
          i++;
          if (i < discoveryMessages.length) {
              setLoadingMessage(discoveryMessages[i]);
          } else {
              clearInterval(interval);
              setView("main");
          }
      }, 1500);
  };

  return (
    <main className="min-h-screen p-8 flex flex-col items-center bg-zinc-950 text-white relative overflow-x-hidden transition-colors duration-300">

      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-400/10 rounded-full blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        {view === "landing" && (
            <motion.div 
                key="landing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="relative z-10 w-full max-w-6xl flex flex-col items-center mt-20"
            >
                <div className="text-center mb-16">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex justify-center mb-8"
                    >
                        <div className="relative w-64 h-20">
                            <Image src="/logo-dark.png" alt="Mosaic AI" fill className="object-contain" priority />
                        </div>
                    </motion.div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
                        Intelligence for the <br /> New Real Estate Economy
                    </h1>
                    <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
                        Mosaic AI leverages the x402 Protocol to deliver autonomous agents for property marketing, legal analysis, and protocol-native payments.
                    </p>
                    <button 
                        onClick={handleExplore}
                        className="px-10 py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/10"
                    >
                        Explore Licensed Agents
                    </button>
                </div>

                <UsageVisualizations />

                <div className="mt-20 text-center">
                    <p className="text-zinc-500 text-sm uppercase tracking-widest font-bold">Powered by Google Agentic Payments Protocol</p>
                </div>
            </motion.div>
        )}

        {view === "discovering" && (
            <motion.div 
                key="discovering"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative z-10 h-[80vh] flex flex-col items-center justify-center text-center"
            >
                <div className="relative w-24 h-24 mb-8">
                    <div className="absolute inset-0 border-4 border-zinc-800 rounded-full" />
                    <motion.div 
                        className="absolute inset-0 border-4 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 animate-pulse">{loadingMessage}</h2>
                <p className="text-zinc-500 font-mono text-sm tracking-tighter">Searching for protocol-compliant agents on local nodes...</p>
            </motion.div>
        )}

        {view === "main" && (
            <motion.div 
                key="main"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-2xl flex flex-col items-center mt-10"
            >
                <div className="text-center mb-8">
                    <Link href="#" onClick={() => setView("landing")}>
                        <div className="flex justify-center mb-6 cursor-pointer hover:opacity-80 transition-opacity">
                            <div className="relative w-48 h-16">
                                <Image src="/logo-dark.png" alt="Mosaic AI" fill className="object-contain" priority />
                            </div>
                        </div>
                    </Link>
                    <p className="text-zinc-400 text-base">
                        Agentic Property Intelligence Platform
                    </p>
                </div>

                {/* Agent Selection */}
                <AgentSelector selected={selectedAgent} onSelect={setSelectedAgent} />

                {uploadStatus === "success" && micrositeUrl ? (
                    <div className="w-full">
                        <MicrositePreview url={micrositeUrl} agentType={selectedAgent} />
                        <button 
                            onClick={() => { setUploadStatus("idle"); setFiles([]); setMicrositeUrl(null); }}
                            className="w-full mt-4 py-3 text-zinc-400 hover:text-white transition-colors"
                        >
                            Start New Analysis
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6 w-full">
                        {/* Dropzone */}
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`
                            border-2 border-dashed rounded-2xl p-12 transition-all duration-300 group relative overflow-hidden
                            ${isDragOver 
                                ? (selectedAgent === 'property' ? "border-mosaic-blue bg-blue-900/10" : "border-mosaic-green bg-green-900/10") 
                                : (uploadStatus === "error" ? "border-red-500 bg-red-900/10" : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 shadow-sm")}
                            `}
                        >
                            {uploadStatus === "error" && (
                                <div className="absolute top-0 left-0 w-full bg-red-500/80 text-white text-xs font-bold py-1 text-center">
                                    ❌ {loadingMessage || "Process Failed"}
                                </div>
                            )}
                            <div className="flex flex-col items-center gap-4 text-center relative z-10">
                                <div className={`w-16 h-16 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ${selectedAgent === 'property' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                    <span className="text-2xl">{selectedAgent === 'property' ? '⚡️' : '📄'}</span>
                                </div>
                                <div>
                                    <p className="text-lg font-medium text-zinc-200">
                                        {selectedAgent === 'property' ? 'Upload Property Brochure' : 'Upload Lease Document'}
                                    </p>
                                    <p className="text-sm text-zinc-500 mt-1">
                                        {selectedAgent === 'property' ? 'PDFs, Images supports multi-file upload' : 'PDF, Word Documents supported'}
                                    </p>
                                </div>
                                
                                <input type="file" multiple onChange={handleFileChange} className="hidden" id="fileInput" />
                                <label htmlFor="fileInput" className="mt-4 px-6 py-2 rounded-full bg-white text-black font-medium text-sm hover:bg-zinc-200 cursor-pointer transition-colors">
                                    Browse Files
                                </label>
                            </div>
                        </div>
                        
                        {/* File List & Action Button */}
                        {files.length > 0 && (
                            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 shadow-sm">
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-3">Selected Documents ({files.length})</h3>
                                <ul className="space-y-2 mb-4">
                                    {files.map((f, i) => (
                                        <li key={i} className="flex justify-between items-center text-sm text-zinc-300 bg-zinc-800/50 px-3 py-2 rounded-lg border border-transparent">
                                            <span className="truncate max-w-[80%]">{f.name}</span>
                                            <span className="text-zinc-500 text-xs">{(f.size / 1024 / 1024).toFixed(2)} MB</span>
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    onClick={handleAnalyze}
                                    disabled={uploadStatus === "uploading" || uploadStatus === "processing"}
                                    className={`w-full py-3 rounded-xl text-white font-medium transition-all flex justify-center items-center shadow-lg disabled:opacity-50 ${selectedAgent === 'property' ? 'bg-mosaic-blue hover:bg-blue-600 shadow-blue-500/20' : 'bg-mosaic-green hover:bg-green-600 shadow-green-500/20'}`}
                                >
                                    {uploadStatus === "uploading" || uploadStatus === "processing" ? (
                                        <div className="flex items-center gap-3">
                                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                            <span className="animate-pulse">{loadingMessage}</span>
                                        </div>
                                    ) : (
                                        selectedAgent === 'property' ? "Generate Microsite" : "Analyze Lease"
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        )}
      </AnimatePresence>

      {view === "main" && <MicrositeList refreshTrigger={refreshTrigger} />}

      {showPayment && (
        <PaymentModal
          price={paymentPrice}
          onSuccess={handlePaymentSuccess}
          onCancel={() => setShowPayment(false)}
        />
      )}
    </main>
  );
}

