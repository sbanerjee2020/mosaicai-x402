"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PropertyData } from "@/types/property";
import BuilderLayout from "@/components/MicrositeBuilder/BuilderLayout";
import { useWallet } from "@/context/WalletContext";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

export default function EditMicrositePage() {
    const { id } = useParams();
    const router = useRouter();
    const { address } = useWallet();
    const [data, setData] = useState<PropertyData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetch(`/api/microsite/${id}`)
            .then((res) => {
                if (!res.ok) throw new Error("Not found");
                return res.json();
            })
            .then((record) => {
                setData(record.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    const handleUpdate = (newData: PropertyData) => {
        setData(newData);
    };

    const handleSave = async () => {
        if (!data || !address) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/microsite/${id}/update`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-wallet-address": address
                },
                body: JSON.stringify({ data })
            });

            if (!res.ok) throw new Error("Failed to save");
            
            // Optional: Show toast
            console.log("Saved successfully");
        } catch (e) {
            console.error("Save failed", e);
            alert("Failed to save changes. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleEnrich = async () => {
        if (!address) return;
        try {
            const res = await fetch(`/api/microsite/${id}/enrich`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-wallet-address": address
                }
            });

            if (!res.ok) throw new Error("Enrichment failed");
            
            const result = await res.json();
            
            // Reload data
            const recordRes = await fetch(`/api/microsite/${id}`);
            const record = await recordRes.json();
            setData(record.data);
            
            alert(`Enrichment Complete! Added ${result.addedImages} images and neighborhood stats.`);
        } catch (e) {
            console.error("Enrichment error", e);
            alert("Enrichment failed. Please try again.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (!data) {
        return <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">Record Not Found</div>;
    }

    return (
        <div className="flex flex-col h-screen bg-zinc-950 text-white">
            {/* Header */}
            <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-800 bg-zinc-900">
                <div className="flex items-center gap-4">
                    <Link 
                        href={`/site/${id}`} 
                        className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                        title="Back to Preview"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="font-bold text-lg">Microsite Builder</h1>
                    <span className="text-xs text-zinc-500 hidden sm:inline">
                        {data.addressSingle || data.address || "Untitled Property"}
                    </span>
                </div>

                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-sm font-bold rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </header>

            {/* Builder Layout */}
            <div className="flex-1 overflow-hidden">
                <BuilderLayout data={data} onUpdate={handleUpdate} onEnrich={handleEnrich} />
            </div>
        </div>
    );
}
