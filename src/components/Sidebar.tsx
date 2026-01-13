"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutDashboard, FileText, Zap, Settings, CreditCard, LogOut, Mic } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentFilter = searchParams.get("filter");

    const links = [
        { href: "/dashboard", label: "All Tasks", icon: LayoutDashboard, filter: null },
        { href: "/dashboard?filter=lease", label: "Lease Abstractions", icon: FileText, filter: "lease" },
        { href: "/dashboard?filter=podcast", label: "Podcast Agents", icon: Mic, filter: "podcast" },
        { href: "/dashboard?filter=marketing", label: "Offering Memorandums", icon: Zap, filter: "marketing" },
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
                    const isDashboard = pathname === "/dashboard";
                    const isActive = link.href.includes("?") 
                        ? (pathname === link.href.split("?")[0] && currentFilter === link.filter)
                        : (pathname === link.href && (!isDashboard || !currentFilter));
                    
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
