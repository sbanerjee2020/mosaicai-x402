"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import Header from "@/components/Header";
import Link from "next/link";
import PaymentModal from "@/components/PaymentModal";
import { UploadCloud, FileText, Zap, ArrowLeft, Mic } from "lucide-react";

import { useEffect } from "react";

// Full Screen Progress Overlay (Updated for Async)
function ProgressOverlay({ 
    initialStep, 
    type, 
    resultUrl, 
    taskId,
    onStartNew,
    onClose
}: { 
    initialStep: number, 
    type: 'marketing' | 'lease' | 'podcast', 
    resultUrl?: string,
    taskId?: string,
    onStartNew: () => void,
    onClose: () => void
}) {
    const router = useRouter();
    const { address } = useWallet();
    const [status, setStatus] = useState<'processing' | 'complete' | 'failed'>('processing');
    const [step, setStep] = useState(initialStep);
    const [finalUrl, setFinalUrl] = useState(resultUrl);

    const agentName = type === 'marketing' ? "Marketing Agent" : type === 'podcast' ? "Podcast Agent" : "Lease Agent";

    useEffect(() => {
        if (!taskId || !address) return;
        
        // Simulating steps visual only while processing
        const stepInterval = setInterval(() => {
            setStep(s => s < 3 ? s + 1 : s);
        }, 2500);

        // Real Polling
        const pollInterval = setInterval(async () => {
            try {
                const res = await fetch("/api/tasks", { headers: { "x-wallet-address": address } });
                const data = await res.json();
                const records = Array.isArray(data) ? data : (data.records || []);
                const task = records.find((t: any) => t.id === taskId || t._id === taskId);
                
                if (task) {
                    if (task.status === 'complete') {
                        setStatus('complete');
                        setStep(4); // Finished
                        setFinalUrl(
                            task.agentType === 'lease' ? `/lease/${task.id || task._id}` 
                            : task.agentType === 'podcast' ? `/podcast/${task.id || task._id}` 
                            : `/site/${task.id || task._id}`
                        );
                        clearInterval(pollInterval);
                        clearInterval(stepInterval);
                    } else if (task.status === 'failed') {
                        setStatus('failed');
                        clearInterval(pollInterval);
                        clearInterval(stepInterval);
                    }
                }
            } catch (e) { console.error(e); }
        }, 3000);

        return () => {
            clearInterval(pollInterval);
            clearInterval(stepInterval);
        };
    }, [taskId, address]);


    const steps = type === 'marketing' 
        ? ["Uploading Assets", "Analyzing Photos", "Generating Offering Memorandum", "Building Document"]
        : type === 'podcast'
            ? ["Uploading Document", "Structuring Script", "Generating Dialogue", "Finalizing Podcast Transcript"]
            : ["Uploading Lease", "OCR & Text Extraction", "Analyzing Clauses", "Calculating Financials"];

    const isComplete = status === 'complete';
    const isFailed = status === 'failed';

    return (
        <div className="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="max-w-md w-full p-8 text-center">
                
                <div className={`w-20 h-20 mx-auto mb-8 rounded-full flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(0,0,0,0.5)] ${isComplete ? 'bg-green-500 text-black scale-110' : (isFailed ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-500 animate-pulse')}`}>
                    {isComplete ? '✓' : (isFailed ? '⚠️' : (type === 'marketing' ? '⚡️' : (type === 'podcast' ? '🎙️' : '📊')))}
                </div>

                <h2 className="text-3xl font-bold mb-2 text-white">
                    {isComplete ? "Ready!" : (isFailed ? "Task Failed" : `${agentName} Working...`)}
                </h2>
                <p className="text-zinc-500 mb-12">
                    {isComplete ? "Your assets have been generated successfully." : (isFailed ? "Something went wrong." : "You can wait here or start another task.")}
                </p>

                {!isFailed && <div className="space-y-6 relative mb-12 text-left bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                    {steps.map((label, i) => {
                        const isCompleted = i < step || isComplete;
                        const isActive = i === step && !isComplete;

                        return (
                            <div key={i} className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${
                                    isCompleted 
                                        ? 'bg-green-500 text-black scale-100 shadow-lg shadow-green-900/20' 
                                        : isActive
                                            ? 'bg-zinc-800 border-2 border-green-500 text-white scale-110'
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
                </div>}

                <div className="flex flex-col gap-4">
                    {isComplete && finalUrl && (
                        <Link href={finalUrl}>
                            <button className="w-full px-8 py-4 bg-white text-black text-lg font-bold rounded-xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] animate-in slide-in-from-bottom-4 duration-500">
                                {type === 'marketing' ? "View Offering Memorandum →" : (type === 'podcast' ? "Read Podcast Transcript →" : "View Lease Report →")}
                            </button>
                        </Link>
                    )}
                    
                    <button 
                         onClick={onStartNew}
                         className="w-full px-8 py-4 bg-zinc-800 border border-zinc-700 text-white text-sm font-bold rounded-xl hover:bg-zinc-700 transition-all"
                    >
                         Start Another Task
                    </button>

                    <button 
                         onClick={() => router.push('/dashboard')}
                         className="text-zinc-500 hover:text-white text-xs uppercase tracking-widest mt-4"
                    >
                         Go to Dashboard
                    </button>
                </div>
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
    const projectId = searchParams.get('projectId');
    const [activeTab, setActiveTab] = useState<'marketing' | 'lease' | 'podcast'>(initialType);

    const [files, setFiles] = useState<File[]>([]);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "processing" | "success" | "error">("idle");
    const [currentTaskId, setCurrentTaskId] = useState<string>("");
    const [loadingMessage, setLoadingMessage] = useState("");
    
    // Visualization State
    const [progressTaskId, setProgressTaskId] = useState<string | null>(null);
    const [progressType, setProgressType] = useState<'marketing' | 'lease' | 'podcast'>('lease');
    
    const [showPayment, setShowPayment] = useState(false);
    const [paymentPrice, setPaymentPrice] = useState("0.00");
    const [isDragging, setIsDragging] = useState(false);

    // UX: Handle Resume from Redirect
    useEffect(() => {
        const resumeTaskId = searchParams.get("resumeTaskId");
        if (resumeTaskId) {
            setUploadStatus("processing");
            setProgressTaskId(resumeTaskId);
            
            if (address) {
                console.log(`[RESUME_UX] Wallet ready. Restoring visualization for ${resumeTaskId}`);
                // Determine type by fetching task quickly
                fetch(`/api/tasks?id=${resumeTaskId}`)
                    .then(res => res.json())
                    .then(task => {
                        if (task?.agentType) {
                            const type = task.agentType === 'property' ? 'marketing' : task.agentType;
                            setProgressType(type);
                        }
                    });
            } else {
                setLoadingMessage("Connecting wallet to resume task...");
            }
        }
    }, [searchParams, address]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(Array.from(e.target.files));
        setUploadStatus("idle");
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            setFiles(Array.from(e.dataTransfer.files));
            setUploadStatus("idle");
        }
    };

    const handleStartNew = () => {
        setFiles([]);
        setUploadStatus("idle");
        setCurrentTaskId("");
        setLoadingMessage("");
    };

    const handleUpload = async (paymentToken?: string) => {
        if (files.length === 0) return;
        setUploadStatus("uploading");
        setLoadingMessage("Starting Agent...");

        try {
             // ... (Payment and FormData logic same as before)
             const formData = new FormData();
             files.forEach(f => formData.append("file", f));
             formData.append("agentType", activeTab);
             if (projectId) formData.append("projectId", projectId);
             if (currentTaskId) formData.append("taskId", currentTaskId);
             
             const headers: Record<string, string> = {};
             if (paymentToken) headers["Authorization"] = `x402 ${paymentToken}`;
             if (address) headers["x-wallet-address"] = address;

             const res = await fetch("/api/upload", {
                 method: "POST",
                 headers,
                 body: formData
             });
             
                 if (res.status === 402) {
                     const data = await res.json();
                     const authHeader = res.headers.get("WWW-Authenticate");
                     const priceMatch = authHeader?.match(/price="([^"]+)"/);
                     const price = priceMatch ? priceMatch[1] : "0";
                     const creditCost = parseInt(price) || 10;
 
                     if (address && credits >= creditCost) {
                         setLoadingMessage(`Using ${creditCost} Credits...`);
                         await fetch("/api/user/credits", {
                             method: "POST",
                             body: JSON.stringify({ 
                                 walletAddress: address, 
                                 amount: -creditCost,
                                 plan: 'usage'
                             })
                         });
                         await refreshCredits();
                         return handleUpload("FREE_TRIAL");
                     }
 
                     setUploadStatus("idle"); 
                     const displayPrice = ((creditCost / 10) - 0.01).toFixed(2);
                     setPaymentPrice(displayPrice);
                     setCurrentTaskId(data.taskId || ""); // Store taskId for PaymentModal
                     setShowPayment(true);
                     return;
                 }

             if (res.ok) {
                 const data = await res.json();
                 // Async Handoff
                 setProgressTaskId(data.id);
                 setProgressType(activeTab);
                 setUploadStatus("processing"); 
                 // We do NOT redirect automatically anymore. 
                 // We show the ProgressOverlay with "processing" state.
             } else {
                 setUploadStatus("error");
                 setLoadingMessage("Failed to start task");
             }
        } catch (e) {
            setUploadStatus("error");
            setLoadingMessage("System Error");
        }
    };

    const handlePaymentSuccess = async (token: string) => {
        setShowPayment(false);
        // Simple and robust: Re-upload the files along with the payment token.
        // This avoids relying on GCS persistence if the user stayed on the page.
        handleUpload(token);
    };

    return (
        <div className="min-h-screen">
            
            {/* FULL SCREEN OVERLAY */}
            {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
                <ProgressOverlay 
                    initialStep={uploadStatus === 'uploading' ? 0 : 1} 
                    type={progressType} 
                    taskId={progressTaskId || ""}
                    onStartNew={handleStartNew}
                    onClose={() => setUploadStatus("idle")}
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
                        <button 
                            onClick={() => setActiveTab('lease')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'lease' 
                                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-sm' 
                                : 'text-zinc-500 hover:text-black dark:hover:text-zinc-300'
                            }`}
                        >
                            <FileText className="w-4 h-4" />
                            Lease Abstraction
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
                        <button 
                            onClick={() => setActiveTab('marketing')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'marketing' 
                                ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-sm' 
                                : 'text-zinc-500 hover:text-black dark:hover:text-zinc-300'
                            }`}
                        >
                            <Zap className="w-4 h-4" />
                            Offering Memorandum
                        </button>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm">
                    <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                        {activeTab === 'marketing' ? 'Upload Offering Memorandum Assets' : (activeTab === 'podcast' ? 'Upload Podcast Document' : 'Upload Lease Document')}
                        <span className="text-xs px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-normal text-zinc-500">
                             {activeTab === 'marketing' ? 'Images Supported' : 'PDF Supported'}
                        </span>
                    </h3>

                    <label 
                        htmlFor="uploadInput"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`block border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${
                        isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]' : 
                        activeTab === 'marketing' 
                            ? 'border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/5 hover:bg-blue-100/50 dark:hover:bg-blue-900/10' 
                            : activeTab === 'podcast'
                                ? 'border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/5 hover:bg-purple-100/50 dark:hover:bg-purple-900/10'
                                : 'border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/5 hover:bg-green-100/50 dark:hover:bg-green-900/10'
                    }`}>
                        <input type="file" id="uploadInput" className="hidden" multiple onChange={handleFileChange} />
                        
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
                                {activeTab === 'marketing' ? "Generate OM" : (activeTab === 'podcast' ? "Generate Podcast" : "Extract Lease")} →
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {showPayment && (
                <PaymentModal
                    key={currentTaskId} // FORCE REMOUNT on new task
                    price={paymentPrice}
                    onSuccess={handlePaymentSuccess}
                    onCancel={() => setShowPayment(false)}
                    taskId={currentTaskId}
                />
            )}
        </div>
    );
}
