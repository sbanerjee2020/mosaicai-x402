"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";

export default function Header({ showLogo = true, className = "" }: { showNav?: boolean, showLogo?: boolean, className?: string }) {
    const { resolvedTheme } = useTheme();
    
    return (
        <header className={`${className} ${showLogo ? 'fixed top-0 left-0 w-full' : 'relative'} z-50 px-6 h-16 flex justify-between items-center bg-transparent`}>
            {/* Logo area - Horizontal Lockup + "x402" */}
            {showLogo ? (
                <div className="flex items-center gap-[10px] select-none">
                    <Link href="/" className="relative w-32 h-10 transition-opacity hover:opacity-90">
                        <Image 
                            src={resolvedTheme === 'dark' ? "/logo-dark.png" : "/logo-light.png"} 
                            alt="Mosaic AI" 
                            fill 
                            className="object-contain" 
                            priority 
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

            {/* Right side - Empty for Narrative focus */}
            <div className="flex items-center gap-3" />
        </header>
    );
}
