"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useWallet } from "@/context/WalletContext";
import { Loader2, Zap, Wallet, ChevronDown, LogOut, HelpCircle } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import NetworkSelector from "./NetworkSelector";
import FAQModal from "./FAQModal";

export default function Header({ showLogo = true, className = "" }: { showNav?: boolean, showLogo?: boolean, className?: string }) {
    const { resolvedTheme } = useTheme();
    const { isConnected, isConnecting, address, connect, disconnect, credits, balance } = useWallet();
    const [showDropdown, setShowDropdown] = useState(false);
    const [showFAQ, setShowFAQ] = useState(false);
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

    // Intercept connection to show Help first
    const handleConnect = () => {
        const hasSeenFAQ = localStorage.getItem("hasSeenFAQ");
        if (!hasSeenFAQ) {
            setShowFAQ(true);
            localStorage.setItem("hasSeenFAQ", "true");
        } else {
            connect();
        }
    };

    return (
        <header className={`${className} ${showLogo ? 'fixed top-0 left-0 w-full' : 'relative'} z-50 px-6 h-16 flex justify-between items-center bg-transparent`}>
            {/* Logo area - Horizontal Lockup + "x402" */}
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
                                // Fallback if logo-light doesn't exist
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
                    className="p-2 mr-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                    title="Help & FAQ"
                >
                    <HelpCircle className="w-5 h-5" />
                </button>

                {/* Network Selector */}
                <NetworkSelector />

                {/* Wallet Connection */}
                {!isConnected ? (
                    <button
                        onClick={handleConnect}
                        disabled={isConnecting}
                        className="flex items-center gap-2 px-4 py-2 bg-foreground text-background text-xs font-bold uppercase tracking-wider rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                        {isConnecting ? (
                            <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Connecting...
                            </>
                        ) : (
                            <>
                                <Wallet className="w-3 h-3" />
                                Connect Wallet
                            </>
                        )}
                    </button>
                ) : (
                    <div className="flex items-center gap-3">
                        {/* Credits Badge */}
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-card/50 backdrop-blur-sm border border-border rounded-lg">
                            <Zap className="w-3 h-3 text-indigo-400 fill-indigo-400" />
                            <span className="text-sm font-bold text-foreground">{credits}</span>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Credits</span>
                        </div>

                        {/* Account Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-card/50 backdrop-blur-sm border border-border rounded-lg hover:border-zinc-600 transition-colors"
                            >
                                <div className="flex flex-col items-start leading-none">
                                    <span className="text-xs font-mono text-muted-foreground">
                                        {address?.slice(0, 6)}...{address?.slice(-4)}
                                    </span>
                                    {balance && (
                                        <span className="text-[10px] text-zinc-500 font-medium">
                                            {balance} ETH
                                        </span>
                                    )}
                                </div>
                                <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {showDropdown && (
                                <div className="absolute top-full right-0 mt-2 w-48 bg-popover border border-border rounded-xl shadow-xl py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-4 py-3 border-b border-border">
                                        <p className="text-xs text-muted-foreground mb-1">Current Balance</p>
                                        <div className="flex items-center gap-1.5">
                                            <Zap className="w-3 h-3 text-indigo-400" />
                                            <span className="font-bold text-foreground">{credits} Credits</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="text-xs font-mono text-foreground">{balance || "0.00"} ETH</span>
                                        </div>
                                    </div>
                                    
                                    <div className="p-1">
                                        <Link 
                                            href="/pricing" 
                                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
                                        >
                                            <Zap className="w-3 h-3" />
                                            Buy Credits
                                        </Link>
                                        <Link 
                                            href="/dashboard?view=profile" 
                                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
                                        >
                                            <Wallet className="w-3 h-3" />
                                            My Profile
                                        </Link>
                                        <button
                                            onClick={disconnect}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-500 dark:text-red-400 hover:bg-muted rounded-lg transition-colors"
                                        >
                                            <LogOut className="w-3 h-3" />
                                            Disconnect
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <FAQModal isOpen={showFAQ} onClose={() => setShowFAQ(false)} />
        </header>
    );
}
