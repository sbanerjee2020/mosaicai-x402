"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { Trash2, AlertTriangle, CheckCircle, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
    const { address, refreshCredits } = useWallet();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const handleReset = async () => {
        if (!confirm("Are you sure? This will DELETE ALL tasks and reset your credits. This action cannot be undone.")) return;

        setIsLoading(true);
        try {
            const res = await fetch("/api/admin/reset", {
                method: "POST",
                headers: {
                    "x-wallet-address": address || ""
                }
            });

            if (res.ok) {
                await refreshCredits();
                setSuccessMessage("Workspace has been reset successfully.");
                setTimeout(() => setSuccessMessage(""), 5000);
                router.refresh();
            } else {
                alert("Failed to reset workspace.");
            }
        } catch (e) {
            alert("Error resetting workspace.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8 text-zinc-900 dark:text-zinc-100">Settings</h1>

            <div className="space-y-8">
                {/* Profile Section */}
                <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                             <div className="w-4 h-4 rounded-full bg-current" />
                        </div>
                        Wallet Profile
                    </h2>
                    <div className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800">
                        <div className="flex-1">
                            <p className="text-sm text-zinc-500 uppercase font-bold tracking-wider mb-1">Connected Address</p>
                            <p className="font-mono text-lg">{address || "Not Connected"}</p>
                        </div>
                        <button className="text-sm text-blue-500 hover:text-blue-400 font-medium">
                            Manage Wallet
                        </button>
                    </div>
                </section>

                {/* Danger Zone */}
                <section className="bg-red-50 dark:bg-red-950/10 border border-red-200 dark:border-red-900/30 rounded-2xl p-8">
                    <h2 className="text-xl font-bold mb-4 text-red-600 dark:text-red-500 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Danger Zone
                    </h2>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                        Resetting your workspace will permanently delete all generated microsites, lease analyses, and transaction history. Your credit balance will be reset to the starter amount.
                    </p>

                    {successMessage && (
                        <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                            <CheckCircle className="w-5 h-5" />
                            {successMessage}
                        </div>
                    )}

                    <button 
                        onClick={handleReset}
                        disabled={isLoading}
                        className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <RefreshCcw className="w-4 h-4 animate-spin" />
                                Resetting...
                            </>
                        ) : (
                            <>
                                <Trash2 className="w-4 h-4" />
                                Reset Workspace Data
                            </>
                        )}
                    </button>
                </section>
            </div>
        </div>
    );
}
