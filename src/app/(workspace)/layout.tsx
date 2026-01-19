import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
        <Suspense fallback={null}>
            <Sidebar />
        </Suspense>
        <div className="pl-64 min-h-screen transition-all flex flex-col">
            <Suspense fallback={null}>
                <Header showLogo={false} showNav={false} />
                {children}
            </Suspense>
        </div>
    </div>
  );
}
