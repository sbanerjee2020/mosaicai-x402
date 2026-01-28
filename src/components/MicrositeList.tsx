
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DARRecord } from "@/types/property";
import { useWallet } from "@/context/WalletContext";
import { History, Zap, CheckCircle2, AlertCircle, Loader2, Wallet, CreditCard } from "lucide-react";

// --- Sub-component for Task Cards ---
function TaskCard({ site, animFrame, viewMode = 'grid' }: { site: DARRecord; animFrame: number; viewMode?: 'grid' | 'list' }) {
  // ... existing consts ...
  const isLease = site.agentType === 'lease';
  const isPodcast = site.agentType === 'podcast';
  const isProcessing = site.status === 'processing';
  const isFailed = site.status === 'failed';

  // Specific Agent Name
  const agentName = isLease ? "Lease Agent" : isPodcast ? "Podcast Agent" : "Marketing Agent";
  
  // Link Logic
  const href = (isProcessing || isFailed) 
    ? '#' 
    : (isLease ? `/lease/${site.id}` : (isPodcast ? `/podcast/${site.id}` : `/site/${site.id}`));

  const hoverColor = isLease ? 'group-hover:border-mosaic-green' : (isPodcast ? 'group-hover:border-purple-500' : 'group-hover:border-mosaic-blue');
  const titleColor = isLease ? 'group-hover:text-mosaic-green' : (isPodcast ? 'group-hover:text-purple-400' : 'group-hover:text-mosaic-blue');
  
  const processingTexts = isLease 
    ? ["Scanning Document...", "Identifying Parties...", "Extracting Clauses...", "Analyzing Financials..."]
    : isPodcast 
    ? ["Reading Document...", "Writing Script...", "Synthesizing Audio...", "Mixing Track..."]
    : ["Analyzing Layout...", "Extracting Photos...", "Scanning Amenities...", "Finalizing Site..."];

  const iconDisplay = isLease ? '📄' : isPodcast ? '🎙️' : '🏠';
  const typeLabel = isLease ? 'Lease Analysis' : isPodcast ? 'Podcast Agent' : 'OM Generator';
  const typeColorClass = isLease ? 'text-mosaic-green bg-green-500/10 border-green-500/20' : isPodcast ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' : 'text-blue-400 bg-blue-500/10 border-blue-500/20';

  // Payment Logic Helper
  const getPaymentInfo = () => {
      // 1. Basic Validation
      if (!site.payment) {
          // No payment record at all
          if (site.quotedPrice && parseFloat(site.quotedPrice) > 0) {
               return { label: "Trial", icon: null, amount: `$${site.quotedPrice}` };
          }
          return { label: "Trial", icon: null, amount: null };
      }

      const { amount, token, txHash } = site.payment;
      const amountNum = parseFloat(amount);

      // 2. Identify Method
      const isEth = token === 'ETH' || (txHash && txHash.startsWith('0x'));
      const isStripe = token === 'USD' || token === 'STRIPE' || (txHash && txHash.startsWith('pi_'));
      
      // 3. Paid Amount Check
      if (amountNum > 0) {
          if (isEth) return { label: 'Wallet', icon: Wallet, amount: `${amount} ETH` };
          if (isStripe) return { label: 'Card', icon: CreditCard, amount: `$${amount}` };
          return { label: token, icon: null, amount: `${amount} ${token}` };
      } else {
          // Amount is 0 (Trial or Promo) -> Check Quoted Price
          if (site.quotedPrice && parseFloat(site.quotedPrice) > 0) {
               return { label: "Trial", icon: isStripe ? CreditCard : null, amount: `$${site.quotedPrice}` };
          }
          // Legacy Fallback: Assume $1.00 for older records so user sees value
          return { label: "Trial", icon: null, amount: "$1.00" };
      }
  };

  const paymentInfo = getPaymentInfo();

  // LIST VIEW LAYOUT
  if (viewMode === 'list') {
      return (
        <Link 
            href={href} 
            className={`group block w-full ${isProcessing || isFailed ? 'cursor-default' : 'cursor-pointer'}`}
            onClick={(e) => (isProcessing || isFailed) && e.preventDefault()}
        >
            <div className={`flex items-center gap-4 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all ${!isProcessing && !isFailed ? hoverColor : ''}`}>
                
                {/* Icon Box */}
                <div className="w-12 h-12 shrink-0 bg-zinc-100 dark:bg-zinc-950 rounded-lg flex items-center justify-center text-2xl border border-zinc-200 dark:border-zinc-800">
                    {site.data?.imageUrl && !isLease && !isPodcast ? (
                        <Image src={site.data.imageUrl} alt="P" fill className="object-cover rounded-lg" />
                    ) : iconDisplay}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border ${typeColorClass}`}>
                            {typeLabel}
                        </span>
                        {isProcessing && <span className="text-[10px] text-green-600 dark:text-green-400 animate-pulse">Processing...</span>}
                        {isFailed && <span className="text-[10px] text-red-600 dark:text-red-500">Failed</span>}
                    </div>
                    {isLease ? (
                        <h3 className={`text-sm font-bold text-zinc-900 dark:text-white truncate ${!isProcessing && titleColor}`}>
                             {site.leaseData?.tenantName || "Untitled Lease"}
                        </h3>
                    ) : isPodcast ? (
                        <h3 className={`text-sm font-bold text-zinc-900 dark:text-white truncate ${!isProcessing && titleColor}`}>
                             {site.podcastData?.title || "Untitled Podcast"}
                        </h3>
                    ) : (
                         <h3 className={`text-sm font-bold text-zinc-900 dark:text-white truncate ${!isProcessing && titleColor}`}>
                             {site.data?.address || "Untitled Property"}
                        </h3>
                    )}
                </div>

                {/* Credits / Payment */}
                <div className="text-right shrink-0 flex flex-col items-end">
                     <span className="text-[10px] text-zinc-400 font-mono font-bold block">
                        {paymentInfo.amount || "Free"}
                     </span>
                     {paymentInfo.label !== "Trial" && (
                         <div className="flex items-center gap-1 text-[9px] text-zinc-600">
                            {paymentInfo.icon && <paymentInfo.icon className="w-3 h-3" />}
                            <span>{paymentInfo.label}</span>
                         </div>
                     )}
                     {paymentInfo.label === "Trial" && <span className="text-[9px] text-zinc-600">Trial Mode</span>}
                </div>
            </div>
        </Link>
      )
  }

  // GRID VIEW (Default)
  return (
    <Link 
      href={href} 
      className={`group ${isProcessing || isFailed ? 'cursor-default' : 'cursor-pointer'}`}
      onClick={(e) => (isProcessing || isFailed) && e.preventDefault()}
    >
      <div className={`relative bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden ${!isProcessing && !isFailed ? hoverColor : ''} transition-all duration-300 flex flex-col aspect-[4/5] ${!isProcessing && !isFailed ? 'hover:scale-105 hover:shadow-xl' : ''}`}>
        
        {/* PROCESSING OVERLAY */}
        {isProcessing && (
          <div className="absolute inset-0 z-20 bg-zinc-100/80 dark:bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4">
            <Loader2 className="w-8 h-8 text-zinc-900 dark:text-white animate-spin mb-3" />
            <p className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-widest mb-1">{agentName}</p>
            <p className="text-[10px] text-green-600 dark:text-green-400 font-mono animate-pulse">
              {processingTexts[animFrame % processingTexts.length]}
            </p>
          </div>
        )}

        {/* FAILED OVERLAY */}
        {isFailed && (
          <div className="absolute inset-0 z-20 bg-red-900/20 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4">
            <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
            <p className="text-xs font-bold text-red-400">Task Failed</p>
          </div>
        )}

        {/* Image / Icon Header */}
        <div className="relative flex-1 bg-zinc-100 dark:bg-zinc-950 min-h-0">
          {isLease ? (
            <div className="flex flex-col items-center justify-center h-full bg-zinc-50 dark:bg-zinc-900/50 p-4 text-center">
              <span className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">📄</span>
              <span className="text-[10px] font-bold text-mosaic-green uppercase tracking-widest bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">Lease Analysis</span>
            </div>
          ) : isPodcast ? (
            <div className="flex flex-col items-center justify-center h-full bg-zinc-50 dark:bg-zinc-900/50 p-4 text-center">
              <span className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">🎙️</span>
              <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">Podcast Agent</span>
            </div>
          ) : site.data?.imageUrl ? (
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
          
          {site.payment && parseFloat(site.payment.amount) > 0 && (
            <div className="absolute top-2 right-2 bg-green-500/10 backdrop-blur-md border border-green-500/20 text-green-400 text-[8px] font-mono w-4 h-4 rounded-full flex items-center justify-center shadow-sm" title="Paid">
              <CheckCircle2 className="w-3 h-3" />
            </div>
          )}
        </div>

        {/* Content - Compact */}
        <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
          {isLease ? (
            <>
              <h3 className={`text-sm font-bold text-zinc-900 dark:text-white mb-0.5 ${!isProcessing && titleColor} transition-colors line-clamp-1`}>
                {site.leaseData?.tenantName || "Untitled"}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-500 text-[10px] line-clamp-1 h-4">
                {site.leaseData?.landlordName || "N/A"}
              </p>
            </>
          ) : isPodcast ? (
            <>
              <h3 className={`text-sm font-bold text-zinc-900 dark:text-white mb-0.5 ${!isProcessing && titleColor} transition-colors line-clamp-1`}>
                {site.podcastData?.title || "Untitled Podcast"}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-500 text-[10px] line-clamp-1 h-4">
                {site.podcastData?.summary || "Real Estate Discussion"}
              </p>
            </>
          ) : (
            <>
              <h3 className={`text-sm font-bold text-zinc-900 dark:text-white mb-0.5 ${!isProcessing && titleColor} transition-colors line-clamp-1`}>
                {site.data?.address || "Untitled"}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-500 text-[10px] line-clamp-1 h-4">
                {site.data?.price ? `$${site.data.price.toLocaleString()}` : "Price Upon Request"}
              </p>
            </>
          )}

          {/* Spent / Type info */}
          <div className="flex justify-between items-center mt-3 pt-2 border-t border-zinc-200 dark:border-zinc-800/50">
             <div className="flex items-center gap-1.5">
                {paymentInfo.amount ? (
                    <>
                        {paymentInfo.icon && <paymentInfo.icon className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />}
                        <span className="text-[9px] font-mono text-zinc-600 dark:text-zinc-400 font-bold">
                            {paymentInfo.amount}
                        </span>
                    </>
                ) : (
                    <>
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50" />
                        <span className="text-[9px] font-mono text-zinc-600 dark:text-zinc-400">Trial</span>
                    </>
                )}
             </div>
             <span className="text-[8px] text-zinc-600 dark:text-zinc-400 bg-zinc-200 dark:bg-zinc-800/50 px-1.5 py-0.5 rounded uppercase tracking-widest font-bold">
               {site.agentType}
             </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function MicrositeList({ refreshTrigger, filter = "all", viewMode = "grid", onClear }: { refreshTrigger: number, filter?: string, viewMode?: 'grid' | 'list', onClear?: () => void }) {
  const { address, user } = useWallet();
  const [microsites, setMicrosites] = useState<DARRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [internalTrigger, setInternalTrigger] = useState(0);
  const [animFrame, setAnimFrame] = useState(0);

  // Status Animation Loop
  useEffect(() => {
    const int = setInterval(() => setAnimFrame(f => f + 1), 2000);
    return () => clearInterval(int);
  }, []);

  // Main Data Loading
  useEffect(() => {
    // If not connected AND not logged in, don't fetch
    if (!address && !user) {
      setMicrosites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    // Use connected address, or fallback to user's saved address
    const headers: Record<string, string> = {};
    if (address) {
        headers["x-wallet-address"] = address;
    } else if (user?.walletAddress) {
        headers["x-wallet-address"] = user.walletAddress;
    } else if (user?.id || (user as any)?._id) {
        // Fallback for Email Users without Wallet
         headers["x-user-id"] = user?.id || (user as any)?._id;
    }

    fetch("/api/tasks", { headers })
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
  }, [refreshTrigger, internalTrigger, address, user, filter]);

  // Polling for active tasks
  useEffect(() => {
    const hasProcessing = microsites.some(s => s.status === 'processing');
    if (hasProcessing) {
      const interval = setInterval(() => {
        setInternalTrigger(prev => prev + 1);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [microsites]);

  // Handle Clear removed from here, exposed via prop

  if (loading && microsites.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-12 text-zinc-500 animate-pulse">
        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading Activity...
      </div>
    );
  }

  if (microsites.length === 0 && !loading) {
      // If we have a user but no tasks -> Empty State
      // If we have NO user and NO address -> Null (don't show empty state, likely auth loading or not logged in)
      if (!address && !user) return null;
      // return null if you want to hide section, but we usually want to show Empty State if logged in
  }

  const activeTasks = microsites.filter(m => m.status === 'processing');
  const finishedTasks = microsites.filter(m => m.status !== 'processing');

  return (
    <div className="w-full max-w-5xl">
      
      {/* ACTIVE SECTION */}
      {activeTasks.length > 0 && (
        <div className="mb-12">
          {/* Header remains for Active Tasks or remove? User wants 1 header. Active Tasks is separate section. Keep it. */}
          <div className="flex items-center gap-3 mb-6">
            <div className="relative">
              <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div className="absolute inset-0 text-green-600 dark:text-green-400 blur-sm animate-pulse"><Zap className="w-5 h-5" /></div>
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">Active Agents</h2>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-green-500/20 to-transparent ml-4" />
          </div>
          
          <div className={`grid gap-4 ${viewMode === 'list' ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
            {activeTasks.map(site => (
              <TaskCard key={site.id} site={site} animFrame={animFrame} viewMode={viewMode} />
            ))}
          </div>
        </div>
      )}

      {/* HISTORY SECTION */}
      <div className="animate-in fade-in duration-700">
        {/* REMOVED INTERNAL HEADER */}
        
        {finishedTasks.length > 0 ? (
          <div className={`grid gap-4 ${viewMode === 'list' ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
            {finishedTasks.map(site => (
              <TaskCard key={site.id} site={site} animFrame={animFrame} viewMode={viewMode} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center text-zinc-600 dark:text-zinc-500">
            No history yet. Start a new analysis above.
          </div>
        )}
      </div>
    </div>
  );
}
