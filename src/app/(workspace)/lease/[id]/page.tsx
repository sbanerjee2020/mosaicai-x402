"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DARRecord, LeaseClause } from "@/types/property";
import { motion } from "framer-motion";

// Analytics Components
import LeaseFinancialsView from "@/components/LeaseFinancials";
import ScenarioBuilder from "@/components/ScenarioBuilder";
import { analyzeLease } from "@/lib/financials";
import { useWallet } from "@/context/WalletContext";

import FileViewerPanel from "@/components/FileViewerPanel";

export default function LeaseReportPage() {
    const params = useParams();
    const id = params.id as string;
    
    const [record, setRecord] = useState<DARRecord | null>(null);
    const [activeTab, setActiveTab] = useState<"abstract" | "financials">("abstract");
    const [loading, setLoading] = useState(true);
    const [analyzedData, setAnalyzedData] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showFileViewer, setShowFileViewer] = useState(false);
    const { address } = useWallet();

    useEffect(() => {
        if (!id) return;
        console.log(`[LEASE_PAGE] Fetching record for ID: ${id}`);
        fetch(`/api/microsite/${id}`)
            .then(async (res) => {
                if (!res.ok) {
                    console.error(`[LEASE_PAGE] Fetch failed: ${res.status}`);
                    throw new Error("Lease not found");
                }
                return res.json();
            })
            .then((data) => {
                console.log(`[LEASE_PAGE] Record data:`, data);
                setRecord(data);
                // Run Initial Analysis
                if (data.leaseData) {
                    const result = analyzeLease(data.leaseData);
                    console.log(`[LEASE_PAGE] Analysis result:`, result);
                    setAnalyzedData(result);
                } else {
                    console.warn(`[LEASE_PAGE] No leaseData found in record.`);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error(`[LEASE_PAGE] Error:`, err);
                setLoading(false);
            });
    }, [id]);

    const handleScenarioUpdate = (newData: any) => {
        setAnalyzedData(newData);
    };

    const handleSave = async () => {
        if (!address || !id) {
            alert("No wallet connected or missing ID.");
            return;
        }
        try {
            const res = await fetch(`/api/microsite/${id}/update`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "x-wallet-address": address
                },
                body: JSON.stringify({ leaseData: analyzedData })
            });
            if (res.ok) {
                setIsEditing(false);
                alert("Changes saved successfully!");
            } else {
                const err = await res.json();
                alert(`Save failed: ${err.error || 'Unknown error'}`);
            }
        } catch (e) {
            console.error("Save error:", e);
            alert("Failed to save changes due to a network error.");
        }
    };

    const handleDownload = () => {
        if (!analyzedData) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analyzedData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href",     dataStr);
        downloadAnchorNode.setAttribute("download", `lease_analysis_${analyzedData.tenantName || 'export'}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    if (loading) return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-12 h-12 bg-mosaic-green rounded-full opacity-50 mb-4" />
                    <p>Loading Lease Analysis 2.0...</p>
                </div>
            </div>
    );

    if (!record || !record.leaseData || !analyzedData) return <div>Not Found</div>;

    const mainContentClass = showFileViewer 
        ? "transition-all duration-300 md:mr-[50vw] lg:mr-[45vw]" 
        : "transition-all duration-300 mr-0";

    return (
        <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
            <div className={mainContentClass}>
                {/* Header */}
                <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        {/* ... existing header content ... */}
                        <div className="flex items-center gap-4">
                            {!showFileViewer && (
                                <>
                                    <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors">← Dashboard</Link>
                                    <div className="h-6 w-px bg-zinc-700 mx-2" />
                                </>
                            )}
                            <h1 className="font-bold text-lg">{analyzedData.tenantName || "Unknown Tenant"} Lease</h1>
                            <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400 font-mono">ACTIVE</span>
                        </div>

                        <div className="flex items-center gap-2">
                             <div className="flex gap-2 mr-4 bg-black/40 p-1 rounded-xl shadow-inner border border-zinc-800">
                                <TabButton active={activeTab === "abstract"} onClick={() => setActiveTab("abstract")}>
                                    📄 {(!showFileViewer) && "Abstract"}
                                </TabButton>
                                 <TabButton active={activeTab === "financials"} onClick={() => setActiveTab("financials")}>
                                      📊 {(!showFileViewer) && "Financials"}
                                 </TabButton>
                             </div>
                             
                             {/* View Original Button */}
                             {((analyzedData.originalFiles && analyzedData.originalFiles.length > 0) || (record?.data?.originalFiles && record.data.originalFiles.length > 0)) && (
                                 <button
                                     onClick={() => setShowFileViewer(!showFileViewer)}
                                     className={`px-4 py-2 mr-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${showFileViewer ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white'}`}
                                 >
                                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                     </svg>
                                     {showFileViewer ? 'Close' : 'View Original'}
                                 </button>
                             )}

                            {!showFileViewer && (
                                isEditing ? (
                                    <button 
                                        onClick={handleSave}
                                        className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-bold transition-all shadow-lg shadow-green-600/20"
                                    >
                                        Save Changes
                                    </button>
                                ) : (
                                    <>
                                        <button 
                                            onClick={() => setIsEditing(true)}
                                            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition-all"
                                        >
                                            Edit Analysis
                                        </button>
                                        <button 
                                            onClick={handleDownload}
                                            className="px-4 py-2 rounded-lg bg-mosaic-blue hover:bg-blue-500 text-white text-sm font-medium transition-all shadow-lg shadow-blue-600/20"
                                        >
                                            Download
                                        </button>
                                    </>
                                )
                            )}
                        </div>
                    </div>
                </header>

                <main className="max-w-7xl mx-auto px-6 py-8">
                    {activeTab === "abstract" && (
                        <div className={`grid grid-cols-1 gap-8 ${showFileViewer ? '' : 'lg:grid-cols-3'}`}>
                            {/* Abstract Sidebar */}
                            <div className="space-y-6">
                                <SectionTitle>Key Terms</SectionTitle>
                                <EditCard 
                                    label="Tenant" 
                                    value={analyzedData.tenantName} 
                                    isEditing={isEditing}
                                    onChange={(val: string) => setAnalyzedData({...analyzedData, tenantName: val})}
                                />
                                <EditCard 
                                    label="Landlord" 
                                    value={analyzedData.landlordName} 
                                    isEditing={isEditing}
                                    onChange={(val: string) => setAnalyzedData({...analyzedData, landlordName: val})}
                                />
                                 <EditCard 
                                    label="Area (sqft)" 
                                    value={analyzedData.financials?.area} 
                                    isEditing={isEditing}
                                    onChange={(val: string) => setAnalyzedData({...analyzedData, financials: {...analyzedData.financials, area: val}})}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <EditCard 
                                        label="Start Date" 
                                        value={analyzedData.leaseStartDate} 
                                        isEditing={isEditing}
                                        onChange={(val: string) => setAnalyzedData({...analyzedData, leaseStartDate: val})}
                                    />
                                    <EditCard 
                                        label="End Date" 
                                        value={analyzedData.leaseEndDate} 
                                        isEditing={isEditing}
                                        onChange={(val: string) => setAnalyzedData({...analyzedData, leaseEndDate: val})}
                                    />
                                </div>
                            </div>
                            
                            {/* Clauses */}
                            <div className="lg:col-span-2 space-y-6">
                                 <SectionTitle>Critical Clauses</SectionTitle>
                                 <div className="space-y-4">
                                    {analyzedData.clauses.map((c: any, i: number) => (
                                        <ClauseItem 
                                            key={i} 
                                            data={c} 
                                            index={i} 
                                            isEditing={isEditing} 
                                            onUpdate={(updatedClause: any) => {
                                                const newClauses = [...analyzedData.clauses];
                                                newClauses[i] = updatedClause;
                                                setAnalyzedData({...analyzedData, clauses: newClauses});
                                            }} 
                                        />
                                    ))}
                                 </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "financials" && (
                        <LeaseFinancialsView data={analyzedData} />
                    )}

                </main>
            </div>
            
            <FileViewerPanel 
                isOpen={showFileViewer} 
                onClose={() => setShowFileViewer(false)} 
                files={
                    Array.isArray(analyzedData.originalFiles) 
                        ? analyzedData.originalFiles 
                        : (typeof analyzedData.originalFiles === 'string' 
                            ? [analyzedData.originalFiles] 
                            : (record?.data?.originalFiles ? record.data.originalFiles : [])
                        )
                } 
                title={`${analyzedData.tenantName || 'Lease'} Documents`}
            />
        </div>
    );
}

const ClauseItem = ({ data, index, isEditing, onUpdate }: any) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 transition-all duration-300 shadow-sm">
            <div 
                className="p-4 flex flex-col md:flex-row md:items-center gap-4 cursor-pointer hover:bg-zinc-800/30 transition-colors"
                onClick={() => !isEditing && setExpanded(!expanded)}
            >
                {/* Title Section */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`mt-1.5 w-2 h-2 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] shrink-0 transition-colors ${expanded ? 'bg-mosaic-green' : 'bg-zinc-600'}`} />
                    <div className="flex-1 min-w-0">
                        {isEditing ? (
                            <input 
                                className="bg-zinc-800 border border-zinc-700 px-2 py-1 rounded text-white font-bold text-sm w-full outline-none focus:border-mosaic-green"
                                value={data.title}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => onUpdate({...data, title: e.target.value})}
                            />
                        ) : (
                            <h3 className="font-bold text-base text-white leading-tight">{data.title}</h3>
                        )}
                    </div>
                </div>

                {/* Value Section (Always Visible) */}
                <div className="md:w-1/2 flex items-center justify-end">
                    <div className="bg-emerald-950/30 rounded-lg border border-emerald-500/20 px-3 py-2 w-full max-w-sm flex items-start justify-between gap-3 group-hover:border-emerald-500/40 transition-colors h-full">
                        <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider shrink-0 mt-0.5">KEY TERM</span>
                        {isEditing ? (
                            <input 
                                className="bg-zinc-800 border border-zinc-700 px-2 py-1 rounded text-white font-mono text-xs w-full text-right outline-none focus:border-emerald-500"
                                value={data.value}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => onUpdate({...data, value: e.target.value})}
                            />
                        ) : (
                            <span className="font-mono text-sm font-bold text-emerald-300 text-right break-words">{data.value}</span>
                        )}
                    </div>
                </div>

                {/* Expand Chevron */}
                <div className={`p-1 rounded-full text-zinc-500 transition-transform duration-300 ${expanded ? 'rotate-180 bg-zinc-800' : ''}`}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {/* Expandable Details */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${expanded || isEditing ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-4 pt-0 border-t border-zinc-800/50 bg-zinc-900/50">
                     <div className="pt-4">
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest block mb-2">FULL CONTEXT</span>
                        {isEditing ? (
                            <textarea 
                                className="bg-zinc-800 border border-zinc-700 px-3 py-2 rounded text-zinc-400 text-sm leading-relaxed w-full min-h-[80px] outline-none focus:border-zinc-500"
                                value={data.description}
                                onChange={(e) => onUpdate({...data, description: e.target.value})}
                            />
                        ) : (
                            <p className="text-zinc-400 text-sm leading-relaxed">{data.description}</p>
                        )}
                     </div>
                </div>
            </div>
        </div>
    );
};

const TabButton = ({ active, children, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-zinc-400 hover:text-white hover:bg-zinc-800"}`}
    >
        {children}
    </button>
);

const EditCard = ({ label, value, isEditing, onChange }: any) => (
    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 group hover:border-zinc-700 transition-colors">
        <span className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-2 font-bold">{label}</span>
        {isEditing ? (
            <input 
                className="bg-zinc-800 border border-zinc-700 px-3 py-1.5 rounded-lg text-white font-medium text-sm w-full outline-none focus:border-mosaic-green transition-all"
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
            />
        ) : (
            <span className="font-medium text-zinc-100 block truncate text-sm">{value || "N/A"}</span>
        )}
    </div>
);

const SectionTitle = ({children}: any) => (
    <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] border-b border-zinc-900 pb-3 mb-6 flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-mosaic-green rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
        {children}
    </h2>
);

const InfoCard = ({ label, value }: any) => (
    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
        <span className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-bold">{label}</span>
        <span className="font-medium text-white block truncate">{value || "N/A"}</span>
    </div>
);
