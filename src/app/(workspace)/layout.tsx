import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors">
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
