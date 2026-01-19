"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import PaymentModal from "@/components/PaymentModal";
import { useWallet }
from "@/context/WalletContext";
import Header from "@/components/Header";
import { DARRecord } from "@/types/property";


// Full Screen Progress Overlay
function ProgressOverlay({ step, type, onComplete, resultUrl }: { step: number, type: 'marketing' | 'operations', onComplete?: () => void, resultUrl?: string }) {
    const steps = type === 'marketing' 
        ? ["Uploading Assets", "Analyzing Photos", "Generating Marketing Copy", "Building Microsite"]
        : ["Uploading Lease", "OCR & Text Extraction", "Analyzing Clauses", "Calculating Financials"];

    const isComplete = step >= steps.length;

    return (
        <div className="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
            <div className="max-w-md w-full p-8 text-center">
                
                <div className={`w-20 h-20 mx-auto mb-8 rounded-full flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(0,0,0,0.5)] ${isComplete ? 'bg-green-500 text-black scale-110' : 'bg-zinc-800 text-zinc-500 animate-pulse'}`}>
                    {isComplete ? '✓' : (type === 'marketing' ? '⚡️' : '📊')}
                </div>

                <h2 className="text-3xl font-bold mb-2 text-white">
                    {isComplete ? "Ready!" : (type === 'marketing' ? "Creating Microsite..." : "Analyzing Lease...")}
                </h2>
                <p className="text-zinc-500 mb-12">
                    {isComplete ? "Your assets have been generated successfully." : "Please wait while our AI agents process your data."}
                </p>

                <div className="space-y-6 relative mb-12 text-left bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                    {steps.map((label, i) => (
                        <div key={i} className="flex items-center gap-4">
                             <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${i <= step ? 'bg-green-500 text-black scale-100 shadow-lg shadow-green-900/20' : 'bg-zinc-800 text-zinc-600 scale-90'}`}>
                                 {i < step || isComplete ? '✓' : i + 1}
                             </div>
                             <span className={`text-lg transition-colors duration-500 ${i === step && !isComplete ? 'text-white font-bold' : (i < step || isComplete ? 'text-green-400' : 'text-zinc-600')}`}>
                                 {label}
                             </span>
                             {i === step && !isComplete && <div className="ml-auto w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                        </div>
                    ))}
                </div>

                {isComplete && resultUrl && (
                    <Link href={resultUrl}>
                        <button className="px-8 py-4 bg-white text-black text-lg font-bold rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] animate-in slide-in-from-bottom-4 duration-500">
                            {type === 'marketing' ? "View Microsite →" : "View Lease Report →"}
                        </button>
                    </Link>
                )}
            </div>
        </div>
    );
}

function PropertyDetailContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { address, credits, refreshCredits } = useWallet();
    
    const projectId = params.id as string;
    const propertyName = searchParams.get('name') || "Property";

    const [activeTab, setActiveTab] = useState<"marketing" | "operations">("marketing");
    const [files, setFiles] = useState<File[]>([]);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    const [uploadStep, setUploadStep] = useState(0); 
    const [loadingMessage, setLoadingMessage] = useState("");
    const [resultUrl, setResultUrl] = useState<string>("");
    
    // Data List
    const [items, setItems] = useState<DARRecord[]>([]);
    
    // Payment State
    const [showPayment, setShowPayment] = useState(false);
    const [paymentPrice, setPaymentPrice] = useState("0.00");
    const [isDragging, setIsDragging] = useState(false);

    // Fetch Items
    useEffect(() => {
        if(projectId) {
            fetch(`/api/projects/${projectId}/items`)
                .then(res => res.json())
                .then(data => setItems(data.items || []))
                .catch(console.error);
        }
    }, [projectId, uploadStatus]); // Refresh on status change

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(Array.from(e.target.files));
        setUploadStatus("idle");
        setUploadStep(0);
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
            setUploadStep(0);
        }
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

    const handleUpload = async (type: "property" | "lease", paymentToken?: string) => {
        if (files.length === 0) return;
        setUploadStatus("uploading");
        setUploadStep(0);
        const progressInterval = simulateProgress();

        try {
             const formData = new FormData();
             files.forEach(f => formData.append("file", f));
             formData.append("agentType", type);
             formData.append("projectId", projectId);
             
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
                     return handleUpload(type, "FREE_TRIAL");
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
                 // Don't auto-redirect, let overlay show button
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
        handleUpload(activeTab === 'marketing' ? 'property' : 'lease', token);
    };

    const filteredItems = items.filter(i => 
        activeTab === 'marketing' ? i.agentType === 'property' : i.agentType === 'lease'
    );

    return (
        <div className="min-h-screen bg-zinc-950 text-white font-sans">
            <Header />

            {/* FULL SCREEN OVERLAY */}
            {(uploadStatus === 'uploading' || (uploadStatus === 'success' && resultUrl)) && (
                <ProgressOverlay 
                    step={uploadStep} 
                    type={activeTab} 
                    resultUrl={resultUrl}
                />
            )}

            <div className="max-w-6xl mx-auto px-6 py-12">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
                    <Link href="/dashboard" className="hover:text-white">Properties</Link>
                    <span>/</span>
                    <span className="text-white">{propertyName}</span>
                </div>

                <div className="flex justify-between items-start mb-12">
                     <div>
                        <h1 className="text-4xl font-bold mb-2">{propertyName}</h1>
                        <p className="text-zinc-500">Property Command Center</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-6 border-b border-zinc-800 mb-8">
                    <button 
                        onClick={() => setActiveTab("marketing")}
                        className={`pb-4 px-2 font-medium transition-colors border-b-2 ${activeTab === 'marketing' ? 'border-mosaic-blue text-mosaic-blue' : 'border-transparent text-zinc-400 hover:text-white'}`}
                    >
                        Market & List
                    </button>
                    <button 
                        onClick={() => setActiveTab("operations")}
                        className={`pb-4 px-2 font-medium transition-colors border-b-2 ${activeTab === 'operations' ? 'border-mosaic-green text-mosaic-green' : 'border-transparent text-zinc-400 hover:text-white'}`}
                    >
                        Lease & Operations
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left: Action Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-24">
                            <h3 className="font-bold text-lg mb-4">
                                {activeTab === 'marketing' ? "Create Offering Memorandum" : "Analyze New Lease"}
                            </h3>
                            
                            <div 
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                                isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]' : 
                                activeTab === 'marketing' ? 'border-blue-900/50 bg-blue-900/10' : 'border-green-900/50 bg-green-900/10'}`}>
                                <input type="file" id="uploadInput" className="hidden" multiple onChange={handleFileChange} />
                                <label htmlFor="uploadInput" className="cursor-pointer block">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${activeTab === 'marketing' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                        {activeTab === 'marketing' ? '⚡️' : '📄'}
                                    </div>
                                    <p className="font-medium text-sm">Click to Upload</p>
                                    <p className="text-xs text-zinc-500 mt-1">{files.length > 0 ? `${files.length} files` : "PDFs & Images"}</p>
                                </label>
                            </div>
                            
                            {uploadStatus === "error" && (
                                <p className="text-red-500 text-xs text-center mt-2 font-bold max-w-[200px] mx-auto">{loadingMessage}</p>
                            )}

                            {files.length > 0 && (
                                <button 
                                    onClick={() => handleUpload(activeTab === 'marketing' ? 'property' : 'lease')}
                                    className={`w-full mt-4 text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.02] shadow-lg ${activeTab === 'marketing' ? 'bg-mosaic-blue hover:bg-blue-600 shadow-blue-500/20' : 'bg-mosaic-green hover:bg-green-600 shadow-green-500/20'}`}
                                >
                                    {activeTab === 'marketing' ? "Generate Microsite" : "Analyze Lease"}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Right: History List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="font-bold text-zinc-500 text-xs uppercase tracking-widest mb-4">
                            {activeTab === 'marketing' ? "Active Campaigns" : "Lease Analysis History"}
                        </h3>
                        
                        {filteredItems.length > 0 ? (
                            <div className="grid gap-4">
                                {filteredItems.map(item => (
                                    <Link key={item.id} href={item.agentType === 'lease' ? `/lease/${item.id}` : `/site/${item.id}`}>
                                        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex items-center justify-between hover:border-zinc-700 hover:bg-zinc-900/80 transition-all cursor-pointer group">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${item.agentType === 'property' ? 'bg-blue-900/20 text-blue-400' : 'bg-green-900/20 text-green-400'}`}>
                                                     {item.agentType === 'property' ? '⚡️' : '📄'}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-zinc-200 group-hover:text-white">
                                                        {item.agentType === 'lease' 
                                                            ? (item.leaseData?.tenantName || "Unknown Tenant") + " Lease"
                                                            : (item.data.address || "Untitled Property Site")}
                                                    </h4>
                                                    <p className="text-xs text-zinc-500">
                                                        {new Date(item.createdAt).toLocaleDateString()} • {item.agentType === 'lease' ? 'Analysis Report' : 'Microsite'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-zinc-500 group-hover:text-white transition-colors">
                                                →
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-zinc-900/30 border border-zinc-800 rounded-xl border-dashed">
                                <p className="text-zinc-500 text-sm">No items found for this section.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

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

export default function PropertyDetailView() {
    return (
        <Suspense fallback={null}>
            <PropertyDetailContent />
        </Suspense>
    );
}
