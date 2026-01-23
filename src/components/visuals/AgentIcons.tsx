import React from "react";

export const IconLease = () => (
    <div className="relative w-full h-full flex items-center justify-center [perspective:500px]">
        <div className="absolute inset-0 bg-lime-400/20 rotate-45 transform-gpu transition-all duration-700 ease-in-out border border-lime-400/50" />
        <div className="absolute inset-2 bg-white/10 rotate-12 backdrop-blur-sm border border-white/20" />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1 h-6 bg-lime-400 rounded-full" />
            <div className="absolute w-6 h-1 bg-lime-400 rounded-full" />
        </div>
    </div>
);

export const IconPodcast = () => (
    <div className="relative w-full h-full flex items-center justify-center">
         {[1, 2, 3, 4].map((i) => (
             <div 
                key={i}
                className="absolute w-1 bg-lime-400/80 rounded-full animate-pulse"
                style={{ 
                    height: `${i * 20}%`, 
                    left: `${30 + i * 10}%`,
                    animationDelay: `${i * 0.1}s` 
                }}
             />
         ))}
    </div>
);

export const IconOM = () => (
    <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-2 border-2 border-lime-400/40 rounded-sm" />
        <div className="absolute inset-3 bg-lime-400/10 backdrop-blur-md" />
        <div className="absolute bottom-4 right-4 w-3 h-3 bg-lime-400 shadow-[0_0_10px_#ccff00]" />
    </div>
);

export const IconNetwork = () => (
    <div className="relative w-full h-full flex items-center justify-center">
         <div className="absolute w-2 h-2 bg-lime-400 rounded-full animate-ping" />
         <div className="absolute w-16 h-16 border border-lime-400/20 rounded-full" />
         <div className="absolute w-24 h-24 border border-lime-400/10 rounded-full" />
    </div>
);
