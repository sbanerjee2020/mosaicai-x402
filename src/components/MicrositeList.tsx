
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DARRecord } from "@/types/property";

export default function MicrositeList({ refreshTrigger }: { refreshTrigger: number }) {
  const [microsites, setMicrosites] = useState<DARRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/microsites")
      .then((res) => res.json())
      .then((data) => {
        setMicrosites(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [refreshTrigger]);

  const handleClear = async () => {
    if (!confirm("Are you sure you want to clear your entire activity history? This cannot be undone.")) return;
    
    try {
      const res = await fetch("/api/microsites/clear", { method: "POST" });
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
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {microsites.map((site) => {
          const isLease = site.agentType === 'lease';
          const href = isLease ? `/lease/${site.id}` : `/site/${site.id}`;
          const accentColor = isLease ? 'border-mosaic-green/50' : 'border-mosaic-blue/50';
          const hoverColor = isLease ? 'group-hover:border-mosaic-green' : 'group-hover:border-mosaic-blue';
          const titleColor = isLease ? 'group-hover:text-mosaic-green' : 'group-hover:text-mosaic-blue';
          
          return (
            <Link href={href} key={site.id} className="group">
              <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden ${hoverColor} transition-all duration-300 h-full flex flex-col`}>
                
                {/* Image / Icon Header */}
                <div className="relative h-48 w-full bg-zinc-950">
                  {isLease ? (
                    <div className="flex flex-col items-center justify-center h-full bg-zinc-900/50">
                        <span className="text-5xl mb-2">📄</span>
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Lease Analysis</span>
                    </div>
                  ) : site.data.imageUrl ? (
                    <Image 
                      src={site.data.imageUrl} 
                      alt={site.data.address || "Property"} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-zinc-700">
                      <span className="text-4xl">🏠</span>
                    </div>
                  )}
                  
                  {/* Payment Badge */}
                  {site.payment && (
                      <div className="absolute top-2 right-2 bg-green-500/10 backdrop-blur-md border border-green-500/20 text-green-400 text-[10px] font-mono px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                          <span>✓ PAID</span>
                      </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  {isLease ? (
                    <>
                        <h3 className={`text-lg font-bold text-white mb-1 ${titleColor} transition-colors line-clamp-1`}>
                        {site.leaseData?.tenantName || "Untitled Lease"}
                        </h3>
                        <p className="text-zinc-400 text-sm mb-4">
                        Landlord: {site.leaseData?.landlordName || "N/A"}
                        </p>
                    </>
                  ) : (
                    <>
                        <h3 className={`text-lg font-bold text-white mb-1 ${titleColor} transition-colors line-clamp-1`}>
                        {site.data.address || "Untitled Property"}
                        </h3>
                        <p className="text-zinc-400 text-sm mb-4">
                        {site.data.price ? `$${site.data.price.toLocaleString()}` : "Price Upon Request"}
                        </p>
                    </>
                  )}

                  <div className="mt-auto space-y-3">
                      {/* Stats */}
                      <div className="flex gap-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                          {isLease ? (
                              <>
                                <span>{site.leaseData?.clauses.length || 0} Clauses</span>
                                <span>{site.leaseData?.monthlyRent || ""}</span>
                              </>
                          ) : (
                              <>
                                {site.data.bedrooms && <span>{site.data.bedrooms} Beds</span>}
                                {site.data.sqft && <span>{site.data.sqft.toLocaleString()} Sqft</span>}
                              </>
                          )}
                      </div>
                      
                      {/* Payment Detail */}
                      {site.payment && (
                          <div className="pt-3 border-t border-zinc-800/50">
                              <div className="flex justify-between items-center text-[10px] text-zinc-600 font-mono">
                                  <span>TX: {site.payment.txHash.slice(0, 6)}...{site.payment.txHash.slice(-4)}</span>
                                  <span>{site.payment.amount} {site.payment.token}</span>
                              </div>
                          </div>
                      )}
                  </div>
                </div>

              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
