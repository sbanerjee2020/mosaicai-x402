"use client";

import Link from "next/link";

export default function MicrositePreview({ url, agentType = 'property' }: { url: string, agentType?: 'property' | 'lease' }) {
  const isLease = agentType === 'lease';
  return (
    <div className={`mt-8 p-6 bg-zinc-900/50 border rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-700 ${isLease ? 'border-mosaic-green/30' : 'border-green-500/30'}`}>
      <div className={`flex items-center gap-3 mb-4 ${isLease ? 'text-mosaic-green' : 'text-green-400'}`}>
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="text-lg font-semibold">
            {isLease ? "Success! Lease Analysis Ready" : "Success! Memorandum Generated"}
        </h3>
      </div>
      <p className="text-zinc-400 mb-6">
        {isLease 
          ? "Your lease document has been analyzed and the legal abstract is ready for review."
          : "Your property document has been analyzed, parsed into DAR JSON, and your offering memorandum is live."}
      </p>
      <Link
        href={url}
        className={`inline-flex items-center justify-center px-6 py-3 rounded-xl text-white transition-colors font-medium shadow-lg ${isLease ? 'bg-mosaic-green hover:bg-green-600 shadow-green-600/20' : 'bg-green-600 hover:bg-green-500 shadow-green-600/20'}`}
      >
        {isLease ? "View Analysis Report" : "View Memorandum"}
        <svg
          className="w-4 h-4 ml-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14 5l7 7m0 0l-7 7m7-7H3"
          />
        </svg>
      </Link>
    </div>
  );
}
