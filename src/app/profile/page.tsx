"use client";

import React, { useState, useEffect } from 'react';
import Header from "@/components/Header";
import AuthModal from "@/components/auth/AuthModal";
import { useWallet } from "@/context/WalletContext";
import { Loader2, User, Wallet, Zap, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const { user, isConnected, credits, balance, address, updateProfile, isLoadingAuth } = useWallet();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    
    // Form State
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    // Load initial data
    useEffect(() => {
        if (!isLoadingAuth && !user && !isConnected) {
            router.push('/'); // Redirect if not logged in
        }
        if (user) {
            setFirstName(user.firstName || '');
            setLastName(user.lastName || '');
            setEmail(user.email || '');
        }
    }, [user, isConnected, isLoadingAuth, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);
        try {
            await updateProfile({ firstName, lastName, email });
            setMessage({ type: 'success', text: "Profile updated successfully" });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || "Failed to update profile" });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingAuth) {
        return (
            <div className="min-h-screen bg-zinc-50 dark:bg-black/95 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black/95">
             <div className="bg-layer-1" />
             <Header showLogo={true} />

             <div className="max-w-4xl mx-auto px-6 py-24 relative z-10">
                <header className="mb-10">
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">My Profile</h1>
                    <p className="text-zinc-500">Manage your account settings and preferences.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Main Settings Card */}
                    <div className="md:col-span-2 space-y-6">
                        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-500" />
                                Personal Details
                            </h2>
                            
                            {message && (
                                <div className={`p-4 mb-6 rounded-xl border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                    {message.text}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">First Name</label>
                                        <input 
                                            type="text" 
                                            value={firstName}
                                            onChange={e => setFirstName(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Last Name</label>
                                        <input 
                                            type="text" 
                                            value={lastName}
                                            onChange={e => setLastName(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Email Address</label>
                                    <input 
                                        type="email" 
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <p className="text-xs text-zinc-500 mt-2">Used for notifications and account recovery.</p>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <button 
                                        type="submit" 
                                        disabled={isLoading}
                                        className="px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>

                    {/* Sidebar / Status */}
                    <div className="space-y-6">
                        {/* Plan/Credits */}
                        <section className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
                             <div className="relative z-10">
                                <h3 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-1">Available Credits</h3>
                                <div className="flex items-end gap-2 mb-4">
                                    <span className="text-4xl font-bold">{credits}</span>
                                    <span className="text-lg mb-1 opacity-80">credits</span>
                                </div>
                                <button 
                                    onClick={() => router.push('/pricing')}
                                    className="w-full py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg text-sm font-bold transition-colors"
                                >
                                    Get More Credits
                                </button>
                             </div>
                             <Zap className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 rotate-12" />
                        </section>

                        {/* Wallet Status */}
                        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                            <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Wallet className="w-4 h-4" />
                                Connected Wallet
                            </h2>
                            
                            {address ? (
                                <div>
                                    <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 mb-3 break-all font-mono text-sm">
                                        {address}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-green-600 font-bold">
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                        Connected ({balance} ETH)
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-6">
                                    <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-3 text-zinc-400">
                                        <Wallet className="w-6 h-6" />
                                    </div>
                                    <p className="text-sm text-zinc-500 mb-4">No wallet connected</p>
                                    <button 
                                        onClick={() => setIsAuthModalOpen(true)}
                                        className="text-blue-600 text-sm font-bold hover:underline"
                                    >
                                        Connect Wallet
                                    </button>
                                </div>
                            )}
                        </section>

                        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                             <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4" />
                                Account Security
                            </h2>
                            <p className="text-xs text-zinc-500 mb-4">
                                Your account is secured by your email and password.
                            </p>
                            <button 
                                onClick={() => setIsChangePasswordOpen(true)}
                                className="text-zinc-900 dark:text-white text-sm font-bold underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-500"
                            >
                                {user?.hasPassword ? "Change Password" : "Set Password"}
                            </button>
                        </section>
                    </div>
                </div>
             </div>

             {/* Change/Set Password Modal */}
             {isChangePasswordOpen && (
                <ChangePasswordModal 
                    onClose={() => setIsChangePasswordOpen(false)} 
                    hasPassword={user?.hasPassword}
                />
             )}

             {/* Auth Modal for Wallet Connection */}
             <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} defaultTab="wallet" />
        </main>
    );
}

function ChangePasswordModal({ onClose, hasPassword = true }: { onClose: () => void, hasPassword?: boolean }) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match");
            return;
        }

        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    currentPassword: hasPassword ? currentPassword : undefined, 
                    newPassword 
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update password');
            }

            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                    <h3 className="font-bold text-lg dark:text-white">{hasPassword ? "Change Password" : "Set Password"}</h3>
                    <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                        ✕
                    </button>
                </div>
                
                <div className="p-6">
                    {success ? (
                        <div className="text-center py-8">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h4 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Password Updated!</h4>
                            <p className="text-zinc-500">Your password has been changed successfully.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}
                            
                            {hasPassword && (
                                <div>
                                    <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Current Password</label>
                                    <input 
                                        type="password"
                                        value={currentPassword}
                                        onChange={e => setCurrentPassword(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="Enter current password"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">New Password</label>
                                <input 
                                    type="password"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Enter new password"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Confirm New Password</label>
                                <input 
                                    type="password"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Confirm new password"
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full py-3 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                            >
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {hasPassword ? "Update Password" : "Set Password"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
