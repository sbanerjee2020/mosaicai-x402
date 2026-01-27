"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/context/WalletContext';
import { Loader2 } from 'lucide-react';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    defaultTab?: 'signin' | 'signup' | 'wallet';
}

export default function AuthModal({ isOpen, onClose, defaultTab = 'signin' }: AuthModalProps) {
    const router = useRouter();
    const { login, connect, isConnecting } = useWallet();
    const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'wallet'>(defaultTab);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    useEffect(() => {
        if (isOpen) {
            setActiveTab(defaultTab);
        }
    }, [isOpen, defaultTab]);

    if (!isOpen) return null;

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (activeTab === 'signin') {
                await login(email, password);
                onClose();
                router.push('/dashboard');
            } else {
                // Signup
                const res = await fetch('/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, firstName, lastName })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                
                // Auto login after signup? Or just use the session?
                // The signup route sets the cookie, so we just need to update context.
                await login(email, password); 
                onClose();
                router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleWalletConnect = async () => {
        setError(null);
        try {
            await connect();
            // If successful, the context updates. 
            // We should check if profile is complete? 
            // Handled by OnboardingFlow logic ideally.
            onClose();
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || "Failed to connect wallet");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Tabs */}
                <div className="flex border-b border-zinc-200 dark:border-zinc-800">
                    <button
                        onClick={() => setActiveTab('signin')}
                        className={`flex-1 py-4 text-sm font-bold ${activeTab === 'signin' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => setActiveTab('signup')}
                        className={`flex-1 py-4 text-sm font-bold ${activeTab === 'signup' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'}`}
                    >
                        Sign Up
                    </button>
                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`flex-1 py-4 text-sm font-bold ${activeTab === 'wallet' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'}`}
                    >
                        Wallet
                    </button>
                </div>

                <div className="p-6">
                    <h2 className="text-xl font-bold mb-1 text-zinc-900 dark:text-white">
                        {activeTab === 'signin' && 'Welcome Back'}
                        {activeTab === 'signup' && 'Create Account'}
                        {activeTab === 'wallet' && 'Connect Web3'}
                    </h2>
                    <p className="text-sm text-zinc-500 mb-6">
                        {activeTab === 'signin' && 'Enter your credentials to access your account.'}
                        {activeTab === 'signup' && 'Get started with 20 free credits.'}
                        {activeTab === 'wallet' && 'Login securely with your crypto wallet.'}
                    </p>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    {(activeTab === 'signin' || activeTab === 'signup') && (
                        <form onSubmit={handleEmailAuth} className="space-y-4">
                            {activeTab === 'signup' && (
                                <div className="grid grid-cols-2 gap-3">
                                    <input 
                                        type="text" 
                                        placeholder="First Name"
                                        required
                                        className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 hover:border-zinc-300 focus:border-blue-500 outline-none transition-colors"
                                        value={firstName}
                                        onChange={e => setFirstName(e.target.value)}
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="Last Name"
                                        required
                                        className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 hover:border-zinc-300 focus:border-blue-500 outline-none transition-colors"
                                        value={lastName}
                                        onChange={e => setLastName(e.target.value)}
                                    />
                                </div>
                            )}
                            <input 
                                type="email" 
                                placeholder="Email Address"
                                required
                                className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 hover:border-zinc-300 focus:border-blue-500 outline-none transition-colors"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                            />
                            <input 
                                type="password" 
                                placeholder="Password"
                                required
                                className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 hover:border-zinc-300 focus:border-blue-500 outline-none transition-colors"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                            />
                            
                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full py-3 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                            >
                                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
                            </button>
                        </form>
                    )}

                    {activeTab === 'wallet' && (
                        <div className="space-y-4">
                            <button
                                onClick={handleWalletConnect}
                                disabled={isConnecting}
                                className="w-full py-4 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
                            >
                                {isConnecting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    'Connect Wallet'
                                )}
                            </button>
                            <p className="text-xs text-center text-zinc-400">
                                Supported: MetaMask, Coinbase, Rainbow, Rabby
                            </p>
                        </div>
                    )}
                </div>
                
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 text-center border-t border-zinc-200 dark:border-zinc-800">
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-800 text-sm">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
