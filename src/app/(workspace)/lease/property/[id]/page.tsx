"use client";

import { useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";

export default function PropertyLeaseView() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const projectId = params.id as string;
    const propertyName = searchParams.get('name') || "Property";

    const [files, setFiles] = useState<File[]>([]);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    // Mock existing leases for demo
    const [leases, setLeases] = useState([
        { id: "mock1", tenant: "Acme Corp", date: "2024-10-15", version: "v1 (Draft)" },
        { id: "mock2", tenant: "Beta Ltd", date: "2024-11-01", version: "v1 (Final)" } 
    ]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFiles(Array.from(e.target.files));
    };

    const handleUpload = async () => {
        if (files.length === 0) return;
        setUploadStatus("uploading");
        
        try {
             // Reusing the main upload API
             const formData = new FormData();
             files.forEach(f => formData.append("file", f));
             formData.append("agentType", "lease");
             // In a real app, we'd append 'projectId' here to link it in DB
             
             const res = await fetch("/api/upload", {
                 method: "POST",
                 body: formData
             });
             
             if (res.ok) {
                 const data = await res.json();
                 setUploadStatus("success");
                 // Redirect to analysis
                 router.push(data.micrositeUrl);
             } else {
                 setUploadStatus("error");
             }
        } catch (e) {
            setUploadStatus("error");
        }
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white font-sans">
            <Header />

            <div className="max-w-5xl mx-auto px-6 py-12">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
                    <Link href="/lease/dashboard" className="hover:text-white">Portfolio</Link>
                    <span>/</span>
                    <span className="text-white">{propertyName}</span>
                </div>

                <div className="flex justify-between items-start mb-12">
                     <div>
                        <h1 className="text-4xl font-bold mb-2">{propertyName}</h1>
                        <p className="text-zinc-500">Lease Documents & Analysis Versions</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left: Upload New */}
                    <div className="lg:col-span-1">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-24">
                            <h3 className="font-bold text-lg mb-4">Analyze New Lease</h3>
                            
                            <div className="border-2 border-dashed border-zinc-800 rounded-xl p-8 text-center hover:bg-zinc-800/50 transition-colors">
                                <input type="file" id="leaseUpload" className="hidden" multiple onChange={handleFileChange} />
                                <label htmlFor="leaseUpload" className="cursor-pointer">
                                    <div className="w-12 h-12 bg-green-900/30 text-green-400 rounded-full flex items-center justify-center mx-auto mb-3">
                                        ⚡️
                                    </div>
                                    <p className="font-medium text-sm">Upload PDF / Doc</p>
                                    <p className="text-xs text-zinc-500 mt-1">{files.length > 0 ? `${files.length} files selected` : "Drag and drop or click"}</p>
                                </label>
                            </div>

                            {files.length > 0 && (
                                <button 
                                    onClick={handleUpload}
                                    disabled={uploadStatus === "uploading"}
                                    className="w-full mt-4 bg-mosaic-green text-black font-bold py-3 rounded-xl hover:bg-green-400 transition-colors disabled:opacity-50"
                                >
                                    {uploadStatus === "uploading" ? "Analyzing..." : "Run Analysis"}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Right: List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="font-bold text-zinc-500 text-xs uppercase tracking-widest mb-4">Analysis History</h3>
                        
                        {leases.map((lease) => (
                            <div key={lease.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex justify-between items-center hover:border-zinc-700 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-lg">
                                        📄
                                    </div>
                                    <div>
                                        <h4 className="font-bold">{lease.tenant || "Unnamed Lease"}</h4>
                                        <p className="text-xs text-zinc-500">{lease.version} • {lease.date}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                     {/* In existing app we only have ID, so we use that. For demo mock we hide logic. */}
                                     {/* This link assumes the ID exists in the DB (which mocks don't) */}
                                     {/* So we disable click for mocks or route to a real ID if we had one. */}
                                     <button className="px-4 py-2 bg-zinc-800 text-sm font-medium rounded-lg hover:bg-zinc-700">View Report</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
