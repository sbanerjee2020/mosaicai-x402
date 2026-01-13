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

export default function LeaseReportPage() {
    const params = useParams();
    const id = params.id as string;
    
    const [record, setRecord] = useState<DARRecord | null>(null);
    const [activeTab, setActiveTab] = useState<"abstract" | "financials" | "scenarios">("abstract");
    const [loading, setLoading] = useState(true);
    const [analyzedData, setAnalyzedData] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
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

    return (
        <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-indigo-500/30">
            {/* Header */}
            <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors">← Dashboard</Link>
                        <div className="h-6 w-px bg-zinc-700 mx-2" />
                        <h1 className="font-bold text-lg">{analyzedData.tenantName || "Unknown Tenant"} Lease</h1>
                        <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400 font-mono">ACTIVE</span>
                    </div>

                    <div className="flex items-center gap-2">
                         <div className="flex gap-2 mr-4 bg-black/40 p-1 rounded-xl shadow-inner border border-zinc-800">
                            <TabButton active={activeTab === "abstract"} onClick={() => setActiveTab("abstract")}>
                                📄 Abstract
                            </TabButton>
                            <TabButton active={activeTab === "financials"} onClick={() => setActiveTab("financials")}>
                                 📊 Financials
                            </TabButton>
                            <TabButton active={activeTab === "scenarios"} onClick={() => setActiveTab("scenarios")}>
                                 🧪 Scenarios
                            </TabButton>
                        </div>
                        
                        {isEditing ? (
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
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {activeTab === "abstract" && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
                                    <div key={i} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl group relative">
                                        <div className="flex justify-between mb-2">
                                            {isEditing ? (
                                                <input 
                                                    className="bg-zinc-800 border border-zinc-700 px-2 py-1 rounded text-mosaic-green font-bold text-sm w-full outline-none focus:border-mosaic-green"
                                                    value={c.title}
                                                    onChange={(e) => {
                                                        const newClauses = [...analyzedData.clauses];
                                                        newClauses[i].title = e.target.value;
                                                        setAnalyzedData({...analyzedData, clauses: newClauses});
                                                    }}
                                                />
                                            ) : (
                                                <h3 className="text-mosaic-green font-bold">{c.title}</h3>
                                            )}
                                            
                                            <div className="ml-4">
                                                {isEditing ? (
                                                    <input 
                                                        className="bg-zinc-800 border border-zinc-700 px-2 py-1 rounded text-zinc-300 font-mono text-sm outline-none focus:border-zinc-500"
                                                        value={c.value}
                                                        onChange={(e) => {
                                                            const newClauses = [...analyzedData.clauses];
                                                            newClauses[i].value = e.target.value;
                                                            setAnalyzedData({...analyzedData, clauses: newClauses});
                                                        }}
                                                    />
                                                ) : (
                                                    <span className="font-mono text-sm bg-zinc-800 px-2 py-1 rounded text-zinc-300">{c.value}</span>
                                                )}
                                            </div>
                                        </div>
                                        
                                        {isEditing ? (
                                            <textarea 
                                                className="bg-zinc-800 border border-zinc-700 px-3 py-2 rounded text-zinc-400 text-sm leading-relaxed w-full min-h-[80px] outline-none focus:border-zinc-500"
                                                value={c.description}
                                                onChange={(e) => {
                                                    const newClauses = [...analyzedData.clauses];
                                                    newClauses[i].description = e.target.value;
                                                    setAnalyzedData({...analyzedData, clauses: newClauses});
                                                }}
                                            />
                                        ) : (
                                            <p className="text-zinc-400 text-sm leading-relaxed">{c.description}</p>
                                        )}
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                )}

                {activeTab === "financials" && (
                    <LeaseFinancialsView data={analyzedData} />
                )}

                {activeTab === "scenarios" && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                            <ScenarioBuilder originalData={record.leaseData} onUpdate={handleScenarioUpdate} />
                        </div>
                        <div className="lg:col-span-2">
                             <h3 className="text-zinc-500 font-bold uppercase tracking-wider text-xs mb-4">Live Impact Analysis</h3>
                             <LeaseFinancialsView data={analyzedData} />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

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
