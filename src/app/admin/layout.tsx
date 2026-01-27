
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "X402 Admin Board",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-black text-white selection:bg-lime-400 selection:text-black">
            <header className="px-6 py-4 flex items-center justify-between border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur z-50">
                <div className="flex items-center gap-4">
                    <Link href="/admin" className="font-bold text-xl tracking-wider font-satoshi group">
                        X402 <span className="text-lime-400 group-hover:text-lime-300 transition-colors">Admin</span>
                    </Link>
                </div>
                <div className="flex items-center gap-4">
                    <Link 
                        href="/" 
                        className="text-xs font-mono text-zinc-500 hover:text-white transition-colors border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/5"
                    >
                        Back to App
                    </Link>
                </div>
            </header>
            <main className="p-6 max-w-7xl mx-auto">
                {children}
            </main>
        </div>
    )
}
