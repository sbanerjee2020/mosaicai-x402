"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import Header from "@/components/Header";
import Link from "next/link";
import PaymentModal from "@/components/PaymentModal";
import { UploadCloud, FileText, Zap, ArrowLeft, Mic } from "lucide-react";

import { useEffect } from "react";

// Full Screen Progress Overlay (Reused/Adapted)
function ProgressOverlay({ step, type, resultUrl }: { step: number, type: 'marketing' | 'lease' | 'podcast', resultUrl?: string }) {
    const steps = type === 'marketing' 
        ? ["Uploading Assets", "Analyzing Photos", "Generating Marketing Copy", "Building Microsite"]
        : type === 'podcast'
            ? ["Uploading Document", "Structuring Script", "Generating Dialogue", "Finalizing Podcast Transcript"]
            : ["Uploading Lease", "OCR & Text Extraction", "Analyzing Clauses", "Calculating Financials"];

    const isComplete = step >= steps.length;

    return (
        <div className="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="max-w-md w-full p-8 text-center">
                
                <div className={`w-20 h-20 mx-auto mb-8 rounded-full flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(0,0,0,0.5)] ${isComplete ? 'bg-green-500 text-black scale-110' : 'bg-zinc-800 text-zinc-500 animate-pulse'}`}>
                    {isComplete ? '✓' : (type === 'marketing' ? '⚡️' : (type === 'podcast' ? '🎙️' : '📊'))}
                </div>

                <h2 className="text-3xl font-bold mb-2 text-white">
                    {isComplete ? "Ready!" : (type === 'marketing' ? "Creating Microsite..." : (type === 'podcast' ? "Generating Podcast..." : "Analyzing Lease..."))}
                </h2>
                <p className="text-zinc-500 mb-12">
                    {isComplete ? "Your assets have been generated successfully." : "Please wait while our AI agents process your data."}
                </p>

                <div className="space-y-6 relative mb-12 text-left bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                    {steps.map((label, i) => {
                        const isCompleted = i < step || isComplete;
                        const isActive = i === step && !isComplete;

                        return (
                            <div key={i} className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${
                                    isCompleted 
                                        ? 'bg-mosaic-green text-black scale-100 shadow-lg shadow-green-900/20' 
                                        : isActive
                                            ? 'bg-zinc-800 border-2 border-mosaic-green text-white scale-110'
                                            : 'bg-zinc-800 text-zinc-500 scale-90'
                                }`}>
                                    {isCompleted ? '✓' : i + 1}
                                </div>
                                <span className={`text-lg transition-colors duration-500 ${isActive ? 'text-white font-bold' : (isCompleted ? 'text-green-400' : 'text-zinc-600')}`}>
                                    {label}
                                </span>
                                {isActive && <div className="ml-auto w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                            </div>
                        );
                    })}
                </div>

                {isComplete && resultUrl && (
                    <Link href={resultUrl}>
                        <button className="px-8 py-4 bg-white text-black text-lg font-bold rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] animate-in slide-in-from-bottom-4 duration-500">
                            {type === 'marketing' ? "View Microsite →" : (type === 'podcast' ? "Read Podcast Transcript →" : "View Lease Report →")}
                        </button>
                    </Link>
                )}
            </div>
        </div>
    );
}

export default function CreateTaskPage() {
    const { address, credits, refreshCredits } = useWallet();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    // Default to 'lease' as priority
    const initialType = (searchParams.get('type') as 'marketing' | 'lease' | 'podcast') || 'lease';
    const [activeTab, setActiveTab] = useState<'marketing' | 'lease' | 'podcast'>(initialType);

    const [files, setFiles] = useState<File[]>([]);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    const [uploadStep, setUploadStep] = useState(0); 
    const [loadingMessage, setLoadingMessage] = useState("");
    const [resultUrl, setResultUrl] = useState<string>("");
    
    const [showPayment, setShowPayment] = useState(false);
    const [paymentPrice, setPaymentPrice] = useState("0.00");

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(Array.from(e.target.files));
        setUploadStatus("idle");
        setUploadStep(0);
    };

    const simulateProgress = () => {
        let s = 0;
        const int = setInterval(() => {
            s++;
            if (s < 4) setUploadStep(s);
            else clearInterval(int);
        }, 2000); 
        return int;
    };

    const handleUpload = async (paymentToken?: string) => {
        if (files.length === 0) return;
        setUploadStatus("uploading");
        setUploadStep(0);
        const progressInterval = simulateProgress();

        try {
             const formData = new FormData();
             files.forEach(f => formData.append("file", f));
             formData.append("agentType", activeTab);
             // No projectId needed anymore
             
             const headers: Record<string, string> = {};
             if (paymentToken) headers["Authorization"] = `x402 ${paymentToken}`;
             if (address) headers["x-wallet-address"] = address;

             const res = await fetch("/api/upload", {
                 method: "POST",
                 headers,
                 body: formData
             });
             
             if (res.status === 402) {
                 clearInterval(progressInterval);
                 
                 if (address && credits > 0) {
                     setLoadingMessage(`Using Credit...`);
                     await fetch("/api/user/credits", {
                         method: "POST",
                         body: JSON.stringify({ walletAddress: address, amount: -1 })
                     });
                     await refreshCredits();
                     return handleUpload("FREE_TRIAL");
                 }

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
                 setUploadStep(4); 
                 await new Promise(r => setTimeout(r, 500)); 
                 setResultUrl(data.micrositeUrl);
                 setUploadStatus("success");
             } else {
                 clearInterval(progressInterval);
                 setUploadStatus("error");
                 setLoadingMessage("Analysis Failed");
             }
        } catch (e) {
            clearInterval(progressInterval);
            setUploadStatus("error");
            setLoadingMessage("System Error");
        }
    };

    const handlePaymentSuccess = (token: string) => {
        setShowPayment(false);
        handleUpload(token);
    };

    // Auto Redirect Effect
    useEffect(() => {
        if (uploadStatus === 'success' && resultUrl) {
           const timer = setTimeout(() => {
                router.push(resultUrl);
           }, 2000); // 2s delay to show verify checkmark
           return () => clearTimeout(timer);
        }
    }, [uploadStatus, resultUrl, router]);

    return (
        <div className="min-h-screen">
            
            {/* FULL SCREEN OVERLAY */}
            {(uploadStatus === 'uploading' || (uploadStatus === 'success' && resultUrl)) && (
                <ProgressOverlay 
                    step={uploadStep} 
                    type={activeTab} 
                    resultUrl={resultUrl}
                />
            )}

            <main className="p-8 max-w-4xl mx-auto">
                <div className="mb-8">
                    <Link href="/dashboard" className="inline-flex items-center text-sm text-zinc-500 hover:text-black dark:hover:text-white mb-4 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold mb-2">Create New Task</h1>
                    <p className="text-zinc-500">Select the type of AI agent you want to deploy.</p>
                </div>

                <div className="flex justify-center mb-8">
                    <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1 rounded-xl inline-flex shadow-sm">
                        <button 
                            onClick={() => setActiveTab('marketing')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'marketing' 
                                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-sm' 
                                : 'text-zinc-500 hover:text-black dark:hover:text-zinc-300'
                            }`}
                        >
                            <Zap className="w-4 h-4" />
                            Marketing
                        </button>
                        <button 
                            onClick={() => setActiveTab('lease')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'lease' 
                                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-sm' 
                                : 'text-zinc-500 hover:text-black dark:hover:text-zinc-300'
                            }`}
                        >
                            <FileText className="w-4 h-4" />
                            Lease Analysis
                        </button>
                        <button 
                            onClick={() => setActiveTab('podcast')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'podcast' 
                                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-sm' 
                                : 'text-zinc-500 hover:text-black dark:hover:text-zinc-300'
                            }`}
                        >
                            <Mic className="w-4 h-4" />
                            Podcast
                        </button>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm">
                    <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                        {activeTab === 'marketing' ? 'Upload Property Assets' : (activeTab === 'podcast' ? 'Upload Podcast Document' : 'Upload Lease Document')}
                        <span className="text-xs px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-normal text-zinc-500">
                             {activeTab === 'marketing' ? 'Images Supported' : 'PDF Supported'}
                        </span>
                    </h3>

                    <div className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                        activeTab === 'marketing' 
                            ? 'border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/5' 
                            : activeTab === 'podcast'
                                ? 'border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/5'
                                : 'border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/5'
                    }`}>
                        <input type="file" id="uploadInput" className="hidden" multiple onChange={handleFileChange} />
                        <label htmlFor="uploadInput" className="cursor-pointer block">
                            <div className="mx-auto w-16 h-16 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                <UploadCloud className={`w-8 h-8 ${
                                    activeTab === 'marketing' 
                                        ? 'text-blue-500' 
                                        : activeTab === 'podcast'
                                            ? 'text-purple-500'
                                            : 'text-green-500'
                                }`} />
                            </div>
                            <p className="font-medium text-lg mb-1">Click to Upload Files</p>
                            <p className="text-sm text-zinc-500">Drag and drop or browse computer</p>
                        </label>
                    </div>

                    {files.length > 0 && (
                        <div className="mt-6 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                                    <span className="font-bold text-zinc-500">{files.length}</span>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Selected Files</p>
                                    <p className="text-xs text-zinc-500">{files.map(f => f.name).join(", ").slice(0, 30)}...</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleUpload()}
                                className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${
                                    activeTab === 'marketing' 
                                        ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' 
                                        : activeTab === 'podcast'
                                            ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
                                            : 'bg-green-600 hover:bg-green-700 shadow-green-500/20'
                                }`}
                            >
                                Start Analysis →
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {showPayment && (
                <PaymentModal
                    price={paymentPrice}
                    onSuccess={handlePaymentSuccess}
                    onCancel={() => setShowPayment(false)}
                />
            )}
        </div>
    );
}
