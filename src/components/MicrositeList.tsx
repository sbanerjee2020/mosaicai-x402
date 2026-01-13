
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DARRecord } from "@/types/property";

import { useWallet } from "@/context/WalletContext";

export default function MicrositeList({ refreshTrigger, filter = "all" }: { refreshTrigger: number, filter?: string }) {
  const { address } = useWallet();
  const [microsites, setMicrosites] = useState<DARRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) {
        setMicrosites([]);
        setLoading(false);
        return;
    }

    setLoading(true);
    fetch("/api/microsites", {
        headers: { "x-wallet-address": address }
    })
      .then((res) => res.json())
      .then((data) => {
        let all = Array.isArray(data) ? data : (data.records || []);
        if (filter === 'marketing') all = all.filter((t: any) => t.agentType === 'property');
        if (filter === 'lease') all = all.filter((t: any) => t.agentType === 'lease');
        if (filter === 'podcast') all = all.filter((t: any) => t.agentType === 'podcast');
        setMicrosites(all);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [refreshTrigger, address, filter]);

  const handleClear = async () => {
    if (!confirm("Are you sure you want to clear your entire activity history? This cannot be undone.")) return;
    
    if (!address) return;

    try {
      const res = await fetch("/api/microsites/clear", { 
          method: "POST",
          headers: { "x-wallet-address": address }
      });
      if (res.ok) {
        setMicrosites([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return null;

  if (microsites.length === 0) return null;

  return (
    <div className="w-full max-w-5xl mt-20">
      <div className="flex justify-between items-center mb-8 border-l-4 border-mosaic-blue pl-4">
        <h2 className="text-xl font-bold text-white">Activity History</h2>
        <button 
           onClick={handleClear}
           className="text-xs font-medium text-zinc-500 hover:text-red-400 transition-colors uppercase tracking-widest flex items-center gap-2"
        >
           <span>🗑️</span> Clear All
        </button>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {microsites.map((site) => {
          const isLease = site.agentType === 'lease';
          const isPodcast = site.agentType === 'podcast';
          const href = isLease ? `/lease/${site.id}` : (isPodcast ? `/podcast/${site.id}` : `/site/${site.id}`);
          const hoverColor = isLease ? 'group-hover:border-mosaic-green' : (isPodcast ? 'group-hover:border-purple-500' : 'group-hover:border-mosaic-blue');
          const titleColor = isLease ? 'group-hover:text-mosaic-green' : (isPodcast ? 'group-hover:text-purple-400' : 'group-hover:text-mosaic-blue');
          
          return (
            <Link href={href} key={site.id} className="group">
              <div className={`bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden ${hoverColor} transition-all duration-300 flex flex-col aspect-[4/5] hover:scale-105 hover:shadow-xl`}>
                
                {/* Image / Icon Header */}
                <div className="relative flex-1 bg-zinc-950 min-h-0">
                  {isLease ? (
                    <div className="flex flex-col items-center justify-center h-full bg-zinc-900/50 p-4 text-center">
                        <span className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">📄</span>
                        <span className="text-[10px] font-bold text-mosaic-green uppercase tracking-widest bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">Lease Analysis</span>
                    </div>
                  ) : isPodcast ? (
                    <div className="flex flex-col items-center justify-center h-full bg-zinc-900/50 p-4 text-center">
                        <span className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">🎙️</span>
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">Podcast Agent</span>
                    </div>
                  ) : site.data.imageUrl ? (
                    <Image 
                      src={site.data.imageUrl} 
                      alt={site.data.address || "Property"} 
                      fill 
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-zinc-700">
                      <span className="text-3xl">🏠</span>
                    </div>
                  )}
                  
                  {/* Payment Badge - Mini */}
                  {site.payment && (
                      <div className="absolute top-2 right-2 bg-green-500/10 backdrop-blur-md border border-green-500/20 text-green-400 text-[8px] font-mono w-4 h-4 rounded-full flex items-center justify-center shadow-sm" title="Paid">
                          <span>✓</span>
                      </div>
                  )}
                </div>

                {/* Content - Compact */}
                <div className="p-3 bg-zinc-900 border-t border-zinc-800">
                  {isLease ? (
                    <>
                        <h3 className={`text-sm font-bold text-white mb-0.5 ${titleColor} transition-colors line-clamp-1`}>
                        {site.leaseData?.tenantName || "Untitled"}
                        </h3>
                        <p className="text-zinc-500 text-[10px] line-clamp-1 h-4">
                        {site.leaseData?.landlordName || "N/A"}
                        </p>
                    </>
                  ) : isPodcast ? (
                    <>
                        <h3 className={`text-sm font-bold text-white mb-0.5 ${titleColor} transition-colors line-clamp-1`}>
                        {site.podcastData?.title || "Untitled Podcast"}
                        </h3>
                        <p className="text-zinc-500 text-[10px] line-clamp-1 h-4">
                        {site.podcastData?.summary || "Real Estate Discussion"}
                        </p>
                    </>
                  ) : (
                    <>
                        <h3 className={`text-sm font-bold text-white mb-0.5 ${titleColor} transition-colors line-clamp-1`}>
                        {site.data.address || "Untitled"}
                        </h3>
                        <p className="text-zinc-500 text-[10px] line-clamp-1 h-4">
                        {site.data.price ? `$${site.data.price.toLocaleString()}` : "Price Upon Request"}
                        </p>
                    </>
                  )}
                </div>

              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
