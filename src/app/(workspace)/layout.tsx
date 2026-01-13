"use client";

import Sidebar from "@/components/Sidebar";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
        <Sidebar />
        <div className="pl-64 min-h-screen transition-all">
            {children}
        </div>
    </div>
  );
}
