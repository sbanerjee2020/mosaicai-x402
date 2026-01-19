"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutDashboard, FileText, Zap, Settings, CreditCard, LogOut, Mic, History, User, PlusCircle } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentView = searchParams.get("view");
    const currentFilter = searchParams.get("filter");

    const links = [
        // NEW: Create Dashboard
        { href: "/dashboard?view=create", label: "Create New", icon: PlusCircle, view: "create" },
        
        // NEW: Activity History (Consolidated)
        { href: "/dashboard?view=history&filter=all", label: "Activity History", icon: History, view: "history", filter: "all" },
        
        // NEW: Profile
        { href: "/dashboard?view=profile", label: "My Profile", icon: User, view: "profile" },
        
        // Existing Footer-ish items
        { href: "/pricing", label: "Plans & Billing", icon: CreditCard },
        { href: "/settings", label: "Settings", icon: Settings },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-zinc-50 dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col transition-colors z-40">
            {/* Logo */}
            <div className="h-20 flex items-center px-6 border-b border-zinc-200 dark:border-zinc-800">
                <Link href="/dashboard" className="relative w-40 h-10 hover:opacity-80 transition-opacity">
                    <Image src="/logo-dark.png" alt="Mosaic AI" fill className="object-contain" priority />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {links.map((link) => {
                    // Logic to determine if active
                    let isActive = false;
                    
                    if (link.href.startsWith("/dashboard")) {
                        // Only active if we are actually ON the dashboard
                        if (pathname === '/dashboard') {
                            // Check view and filter
                            const linkView = link.view;
                            const linkFilter = link.filter;
                            
                            // Default to create if no view
                            const activeView = currentView || "create";
                            
                            if (linkView === activeView) {
                                if (linkView === 'history') {
                                    // For history, check filter strictly
                                    // If link filter is 'all', match if currentFilter is 'all' or null
                                    const activeFilter = currentFilter || "all";
                                    isActive = (linkFilter === activeFilter);
                                } else {
                                    // For create/profile, just match view
                                    isActive = true;
                                }
                            }
                        }
                    } else {
                        // Standard path match for non-dashboard pages
                        isActive = pathname === link.href;
                    }
                    
                    return (
                        <Link 
                            key={link.href} 
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                isActive 
                                    ? "bg-black text-white dark:bg-white dark:text-black shadow-lg" 
                                    : "text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-900 hover:text-black dark:hover:text-white"
                            }`}
                        >
                            <link.icon className="w-5 h-5" />
                            <span className="font-medium text-base">{link.label}</span>
                        </Link>
                    )
                })}
            </nav>

            {/* Footer Actions */}
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                 <div className="flex items-center justify-between px-4">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Theme</span>
                    <ThemeToggle />
                 </div>
                 
                 <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium text-sm">Disconnect</span>
                 </button>
            </div>
        </aside>
    );
}
