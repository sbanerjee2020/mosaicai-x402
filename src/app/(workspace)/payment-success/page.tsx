
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useWallet } from "@/context/WalletContext";

export default function PaymentSuccessPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { refreshCredits } = useWallet();
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Verifying your payment...");

    useEffect(() => {
        const paymentIntentId = searchParams.get("payment_intent");
        if (!paymentIntentId) {
            setStatus("error");
            setMessage("No payment session found.");
            return;
        }

        verifyPayment(paymentIntentId);
    }, [searchParams]);

    const verifyPayment = async (id: string) => {
        try {
            // 1. Check Stripe Status
            const res = await fetch(`/api/stripe/status?payment_intent=${id}`);
            const data = await res.json();

            if (data.status === "succeeded") {
                const { walletAddress, creditsToBuy, paymentMode, taskId } = data.metadata || {};
                
                if (paymentMode === "task" && taskId) {
                    setMessage("Resuming your task...");
                    const resumeRes = await fetch("/api/tasks/resume", {
                        method: "POST",
                        body: JSON.stringify({
                            taskId: taskId,
                            paymentId: id
                        })
                    });
                    const resumeData = await resumeRes.json();
                    
                    if (resumeRes.ok) {
                        const targetUrl = `/create?resumeTaskId=${taskId}`;
                        router.push(targetUrl);
                        return;
                    }
                }

                // Default / Recharge Flow
                if (walletAddress && creditsToBuy) {
                    setMessage("Crediting your account...");
                    // 2. Credit the user (Idempotent)
                    // 2. Credit the user (Idempotent)
                    const creditRes = await fetch("/api/user/credits", {
                        method: "POST",
                        body: JSON.stringify({
                            walletAddress,
                            amount: parseInt(creditsToBuy),
                            plan: 'recharge',
                            paymentId: id
                        })
                    });
                    const creditData = await creditRes.json();
                    if (creditData.credits) {
                        await refreshCredits(creditData.credits);
                    } else {
                        await refreshCredits();
                    }
                }
                
                setStatus("success");
                setMessage("Payment successful! Your credits have been updated.");
                
                // Auto redirect after 3 seconds
                setTimeout(() => {
                    router.push("/dashboard");
                }, 3000);
            } else {
                setStatus("error");
                setMessage(`Payment Status: ${data.status || "Unknown"}`);
            }
        } catch (error) {
            console.error("Verification failed:", error);
            setStatus("error");
            setMessage("Failed to verify payment status.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
            <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center shadow-2xl">
                {status === "loading" && (
                    <div className="animate-in fade-in zoom-in duration-500">
                        <Loader2 className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-6" />
                        <h1 className="text-2xl font-bold mb-2">Processing Payment</h1>
                        <p className="text-zinc-400">{message}</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="animate-in fade-in zoom-in duration-500">
                        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                        </div>
                        <h1 className="text-2xl font-bold mb-2">Payment Confirmed</h1>
                        <p className="text-zinc-400 mb-8">{message}</p>
                        <Link 
                            href="/dashboard"
                            className="inline-flex items-center justify-center px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all gap-2"
                        >
                            Back to Dashboard <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                {status === "error" && (
                    <div className="animate-in fade-in zoom-in duration-500">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">⚠️</span>
                        </div>
                        <h1 className="text-2xl font-bold mb-2">Payment Issue</h1>
                        <p className="text-zinc-400 mb-8">{message}</p>
                        <Link 
                            href="/dashboard"
                            className="text-blue-400 hover:text-blue-300 font-medium"
                        >
                            Return to Dashboard
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
