"use client";

import React, { useState, useEffect } from 'react';
import { useWallet } from '@/context/WalletContext';
import { Loader2, PartyPopper, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function OnboardingFlow() {
    const { user, isConnected, updateProfile, logout } = useWallet();
    const [step, setStep] = useState<'none' | 'profile-setup' | 'welcome' | 'tour'>('none');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Form for Profile Setup
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        // Trigger logic
        if (isConnected && user) {
            console.log("[OnboardingDebug] User State:", { 
                email: user.email, 
                onboardingCompleted: user.onboardingCompleted,
                flagType: typeof user.onboardingCompleted 
            });

            // Check if profile is incomplete (rely on valid flag from backend)
            // Explicitly handle undefined/null as false
            const isCompleted = user.onboardingCompleted === true;
            const isProfileIncomplete = !isCompleted;
            
            if (isProfileIncomplete) {
                // If wallet connected but profile incomplete -> Setup
                console.log("[OnboardingDebug] Triggering Setup - Profile Incomplete");
                setStep('profile-setup');
            } else if (localStorage.getItem('saw_onboarding') !== 'true') {
                 // If profile complete but haven't seen tour -> Welcome
                 setStep('welcome');
            }
        }
    }, [isConnected, user]);

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await updateProfile({ firstName, lastName, email });
            setStep('welcome');
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    const finishOnboarding = () => {
        localStorage.setItem('saw_onboarding', 'true');
        setStep('none');
    };

    if (step === 'none') return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
                
                {/* Profile Setup Step */}
                {step === 'profile-setup' && (
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }} 
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg p-8 shadow-2xl relative"
                    >
                        {/* Close/Disconnect Option */}
                        <div className="absolute top-4 right-4">
                            <button 
                                onClick={logout}
                                className="text-zinc-400 hover:text-red-500 text-xs font-semibold flex items-center gap-1"
                            >
                                Disconnect Wallet
                            </button>
                        </div>

                        <h2 className="text-2xl font-bold mb-2">Complete Your Profile</h2>
                        <p className="text-zinc-500 mb-6">
                            Tell us a bit about yourself to unlock full features and your <span className="text-green-600 font-bold">20 free credits</span>.
                        </p>

                        {error && (
                            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-500 uppercase">First Name</label>
                                    <input 
                                        type="text" required
                                        className="w-full p-3 mt-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border-none focus:ring-2 ring-blue-500"
                                        value={firstName} onChange={e => setFirstName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-500 uppercase">Last Name</label>
                                    <input 
                                        type="text" required
                                        className="w-full p-3 mt-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border-none focus:ring-2 ring-blue-500"
                                        value={lastName} onChange={e => setLastName(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-500 uppercase">Email (for notifications)</label>
                                <input 
                                    type="email" required
                                    className="w-full p-3 mt-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border-none focus:ring-2 ring-blue-500"
                                    value={email} onChange={e => setEmail(e.target.value)}
                                />
                            </div>

                            <button 
                                type="submit"
                                disabled={isLoading} 
                                className="w-full py-4 mt-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex justify-center items-center gap-2"
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : "Save & Continue"}
                            </button>
                        </form>
                    </motion.div>
                )}

                {/* Welcome / 20 Credits Awarded */}
                {step === 'welcome' && (
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }} 
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-8 shadow-2xl text-center relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                        
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                             <PartyPopper className="w-10 h-10" />
                        </div>
                        
                        <h2 className="text-3xl font-bold mb-2">You're In!</h2>
                        <p className="text-zinc-500 mb-8">
                            We've added <span className="text-black dark:text-white font-bold text-lg">20 Credits</span> to your account. Use them to generate microsites, analyze leases, or create podcasts.
                        </p>

                        <button 
                            onClick={finishOnboarding}
                            className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-90 transition-opacity"
                        >
                            Start Exploring
                        </button>
                    </motion.div>
                )}

            </div>
        </AnimatePresence>
    );
}
