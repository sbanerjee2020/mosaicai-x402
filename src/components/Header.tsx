"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useWallet } from "@/context/WalletContext";
import { Loader2, Zap, Wallet, ChevronDown, LogOut, HelpCircle, User } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import NetworkSelector from "./NetworkSelector";
import FAQModal from "./FAQModal";
import AuthModal from "./auth/AuthModal";
import OnboardingFlow from "./onboarding/OnboardingFlow";

// Utility for User Avatar
function UserAvatar({ user, onClick }: { user: any, onClick?: () => void }) {
    const initials = ((user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")).toUpperCase() || "U";
    return (
        <div onClick={onClick} className="w-9 h-9 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black flex items-center justify-center text-xs font-bold shadow-md hover:opacity-90 transition-opacity">
            {initials}
        </div>
    );
}

export default function Header({ showLogo = true, className = "" }: { showNav?: boolean, showLogo?: boolean, className?: string }) {
    const pathname = usePathname();
    const { resolvedTheme } = useTheme();
    const { isConnected, isConnecting, address, disconnect, credits, balance, user, isAuthenticated, logout } = useWallet();
    const [showDropdown, setShowDropdown] = useState(false);
    const [showFAQ, setShowFAQ] = useState(false);
    const [showAuth, setShowAuth] = useState(false);
    const [mounted, setMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    
    // Scroll effect
    const [isScrolled, setIsScrolled] = useState(false);
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleDisconnect = () => {
        disconnect();
        logout();
        setShowDropdown(false);
    };

    return (
        <header className={`${className} ${showLogo ? 'fixed top-0 left-0 w-full' : 'relative'} z-50 px-6 h-16 flex justify-between items-center transition-all duration-300 ${isScrolled ? 'bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800' : 'bg-transparent border-transparent'}`}>
            
            {/* Logo area */}
            {showLogo ? (
                <div className="flex items-center gap-[10px] select-none">
                    <Link href="/" className="relative w-32 h-10 transition-opacity hover:opacity-90">
                        <Image 
                            src={(mounted && resolvedTheme === 'light') ? "/logo-light.png" : "/logo-dark.png"} 
                            alt="Mosaic AI" 
                            fill 
                            className="object-contain" 
                            priority 
                            suppressHydrationWarning
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                if (target.src.includes('logo-light')) {
                                    target.src = '/logo-dark.png';
                                    target.style.filter = 'invert(1)';
                                }
                            }}
                        />
                    </Link>
                    <span className="font-satoshi font-medium text-[16px] tracking-[0.16em] text-zinc-900 dark:text-[#ffffff]/90 opacity-100 pt-0.5">
                        x402
                    </span>
                </div>
            ) : <div />}

            <div className="flex items-center gap-3">
                 {/* Help Button */}
                 <button 
                    onClick={() => setShowFAQ(true)}
                    className="p-2 mr-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                    title="Help & FAQ"
                >
                    <HelpCircle className="w-5 h-5" />
                </button>

                {/* Only show Network Selector if wallet is actually connected/relevant */}
                {isConnected && <NetworkSelector />}

                {/* Auth / Wallet Area */}
                {!isAuthenticated && !isConnected ? (
                     pathname !== '/' && (
                        <button
                            onClick={() => setShowAuth(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-wider rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/10"
                        >
                            Sign In
                        </button>
                    )
                ) : (
                    <div className="flex items-center gap-3">
                        {/* Credits Badge */}
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-zinc-100/50 dark:bg-zinc-800/50 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 rounded-lg">
                            <Zap className="w-3 h-3 text-indigo-500 fill-indigo-500" />
                            <span className="text-sm font-bold text-zinc-900 dark:text-white">{credits}</span>
                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Credits</span>
                        </div>

                        {/* Account Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className="flex items-center gap-2 p-1 pl-2 bg-zinc-100/50 dark:bg-zinc-800/50 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 rounded-lg hover:border-zinc-400 dark:hover:border-zinc-500 transition-colors"
                            >
                                <div className="flex flex-col items-end leading-none mr-1">
                                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                                        {user?.firstName 
                                            ? user.firstName 
                                            : (user?.email 
                                                ? user.email.split('@')[0] 
                                                : (address ? `${address.slice(0, 4)}...${address.slice(-4)}` : "User")
                                            )
                                        }
                                    </span>
                                </div>
                                {user?.firstName ? (
                                    <UserAvatar user={user} />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-sm">
                                        <Wallet className="w-4 h-4" />
                                    </div>
                                )}
                            </button>

                            {/* Dropdown Menu */}
                            {showDropdown && (
                                <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
                                        <p className="text-xs text-zinc-500 mb-1">Signed in as</p>
                                        <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                                            {user?.email || (address ? address : "Guest")}
                                        </p>
                                        {balance !== "0.00" && (
                                            <p className="text-xs font-mono text-zinc-500 mt-1">
                                                {balance} ETH
                                            </p>
                                        )}
                                    </div>
                                    
                                    <div className="p-1">
                                        <Link 
                                            href="/pricing"
                                            onClick={() => setShowDropdown(false)}
                                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                                        >
                                            <Zap className="w-3 h-3" />
                                            Buy Credits
                                        </Link>
                                        <Link 
                                            href="/profile"
                                            onClick={() => setShowDropdown(false)}
                                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                                        >
                                            <User className="w-3 h-3" />
                                            My Profile
                                        </Link>
                                        <button
                                            onClick={handleDisconnect}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                            <LogOut className="w-3 h-3" />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <FAQModal isOpen={showFAQ} onClose={() => setShowFAQ(false)} />
            <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
            <OnboardingFlow />
        </header>
    );
}
