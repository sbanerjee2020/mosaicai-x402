"use client";

import { useEffect, useState, use, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mic, Play, Pause, Download, ArrowLeft, Share2, Volume2, User, BookOpen, Loader2 } from "lucide-react";
import Link from "next/link";
import { DARRecord, PodcastData } from "@/types/property";
import { useWallet } from "@/context/WalletContext";
import FileViewerPanel from "@/components/FileViewerPanel";

export default function PodcastViewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { address } = useWallet();
    const router = useRouter();
    const [record, setRecord] = useState<DARRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationFailed, setGenerationFailed] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [showVolumeSlider, setShowVolumeSlider] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [showFiles, setShowFiles] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const fetchRecord = async () => {
        try {
            const res = await fetch(`/api/microsite/${id}`);
            if (!res.ok) throw new Error("Podcast not found");
            const data = await res.json();
            setRecord(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecord();
    }, [id]);

    const handleGenerateAudio = async () => {
        if (!record || !address || isGenerating) return;
        
        setIsGenerating(true);
        setGenerationFailed(false);
        try {
            const res = await fetch("/api/podcast/generate-audio", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "x-wallet-address": address
                },
                body: JSON.stringify({ id })
            });
            
            if (res.ok) {
                const data = await res.json();
                // Refresh record to get the new audioUrl
                await fetchRecord();
            } else {
                setGenerationFailed(true);
                const err = await res.json();
                console.error("Generation failed", err);
            }
        } catch (err) {
            setGenerationFailed(true);
            console.error("Audio generation trigger failed", err);
        } finally {
            setIsGenerating(false);
        }
    };

    // We no longer auto-trigger here because it's handled in the background during creation.
    // If it's missing, the user can still click the "Generate Audio" button manually.

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => setDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [record?.podcastData?.audioUrl]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        if (audioRef.current) {
            audioRef.current.volume = val;
        }
    };

    const handleShare = async () => {
        if (isSharing) return;
        
        const shareData = {
            title: podcastData?.title || 'Mosaic AI Podcast',
            text: podcastData?.summary || 'Check out this agentic analysis podcast!',
            url: window.location.href,
        };

        setIsSharing(true);
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert("Link copied to clipboard!");
            }
        } catch (err: any) {
            // Only log if it's not a user cancellation
            if (err.name !== 'AbortError') {
                console.error("Share failed", err);
            }
        } finally {
            setIsSharing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-purple-500"></div>
            </div>
        );
    }

    if (!record || !record.podcastData) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-black">
                <h1 className="text-2xl font-bold mb-4">Podcast Not Found</h1>
                <Link href="/dashboard" className="text-purple-500 hover:underline flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </Link>
            </div>
        );
    }

    const { podcastData } = record;

    const formatTime = (time: number) => {
        if (isNaN(time)) return "0:00";
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const contentClass = showFiles 
        ? "transition-all duration-300 md:mr-[50vw] lg:mr-[45vw]" 
        : "transition-all duration-300 mr-0";

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-24 overflow-x-hidden">
            <div className={contentClass}>
                {/* Real Audio Element */}
                {podcastData.audioUrl && (
                    <audio ref={audioRef} src={podcastData.audioUrl} />
                )}

                {/* Upper Section: Hero & Player */}
                <div className="bg-gradient-to-b from-purple-900/40 to-zinc-950 border-b border-zinc-900 p-8 pt-12">
                    <div className="max-w-4xl mx-auto">
                        <Link href="/dashboard" className="inline-flex items-center text-sm text-purple-300 hover:text-white mb-8 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                        </Link>

                        <div className={`flex flex-col gap-8 items-start mb-12 ${showFiles ? '' : 'md:flex-row'}`}>
                            {/* Mock Album Art */}
                            <div className="w-48 h-48 bg-purple-600 rounded-2xl flex items-center justify-center shadow-2xl flex-shrink-0 group overflow-hidden relative">
                                <Mic className="w-20 h-20 text-white group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                            </div>

                            <div className="flex-1">
                                <span className="text-[10px] uppercase tracking-widest font-black text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20 mb-4 inline-block">
                                    Agentic Analysis Series
                                </span>
                                <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight leading-none text-white">
                                    {podcastData.title}
                                </h1>
                                <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl">
                                    {podcastData.summary}
                                </p>
                            </div>
                        </div>

                        {/* Compact Player */}
                        <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/5 p-6 rounded-3xl shadow-2xl">
                            {isGenerating ? (
                                <div className="flex flex-col items-center justify-center py-4 gap-3">
                                    <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                                    <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Generating Real Audio Experience...</p>
                                </div>
                            ) : generationFailed ? (
                                <div className="flex flex-col items-center justify-center py-4 gap-3 text-center">
                                    <p className="text-sm font-bold text-red-400 uppercase tracking-widest mb-2">Audio Generation Failed</p>
                                    <p className="text-xs text-zinc-500 mb-4 max-w-md">
                                        We encountered an issue generating the audio. This usually happens if the AI service is unavailable or credentials are missing.
                                    </p>
                                    <div className="flex gap-4">
                                        <button 
                                            onClick={handleGenerateAudio}
                                            className="px-6 py-2 bg-zinc-800 text-white rounded-full font-bold hover:bg-zinc-700 transition-colors border border-zinc-700"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                </div>
                            ) : !podcastData.audioUrl ? (
                                <div className="flex flex-col items-center justify-center py-4 gap-3">
                                    <button 
                                        onClick={handleGenerateAudio}
                                        className="px-6 py-2 bg-purple-600 text-white rounded-full font-bold hover:bg-purple-500 transition-colors shadow-lg shadow-purple-900/20"
                                    >
                                        Generate Audio
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-6 mb-4">
                                    <button 
                                        onClick={togglePlay}
                                        className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-white/5"
                                    >
                                        {isPlaying ? <Pause className="w-8 h-8 fill-black" /> : <Play className="w-8 h-8 fill-black translate-x-0.5" />}
                                    </button>
                                    
                                    <div className="flex-1">
                                        <div className="flex justify-between text-xs font-mono text-zinc-500 mb-2">
                                            <span>{formatTime(currentTime)}</span>
                                            <span>{formatTime(duration)}</span>
                                        </div>
                                        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden relative">
                                            <div 
                                                className="absolute h-full bg-purple-500 transition-all duration-300"
                                                style={{ width: `${(duration > 0 ? (currentTime / duration) : 0) * 100}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="hidden md:flex items-center gap-4 text-zinc-400">
                                        <div 
                                            className="relative flex items-center gap-2 group"
                                            onMouseEnter={() => setShowVolumeSlider(true)}
                                            onMouseLeave={() => setShowVolumeSlider(false)}
                                        >
                                            <Volume2 
                                                className="w-5 h-5 cursor-pointer hover:text-white transition-colors" 
                                                onClick={() => setVolume(volume === 0 ? 1 : 0)}
                                            />
                                            <div className={`overflow-hidden transition-all duration-300 flex items-center ${showVolumeSlider ? 'w-24 opacity-100' : 'w-0 opacity-0'}`}>
                                                <input 
                                                    type="range" 
                                                    min="0" 
                                                    max="1" 
                                                    step="0.01" 
                                                    value={volume} 
                                                    onChange={handleVolumeChange}
                                                    className="w-20 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                                                />
                                            </div>
                                        </div>
                                        
                                        <a href={podcastData.audioUrl} download className="hover:text-white transition-colors">
                                            <Download className="w-5 h-5" />
                                        </a>
                                        
                                        <button 
                                            onClick={handleShare} 
                                            disabled={isSharing}
                                            className="hover:text-white transition-colors disabled:opacity-50"
                                        >
                                            <Share2 className={`w-5 h-5 ${isSharing ? 'animate-pulse' : ''}`} />
                                        </button>

                                        {/* View Source Button */}
                                        {podcastData?.originalFiles && podcastData.originalFiles.length > 0 && (
                                            <button 
                                                onClick={() => setShowFiles(!showFiles)}
                                                className={`px-3 py-1.5 rounded-full flex items-center gap-2 font-bold text-xs transition-colors ${showFiles ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}
                                            >
                                                <BookOpen className="w-4 h-4" />
                                                <span>{showFiles ? 'Hide Source' : 'View Source'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Content: Script */}
                <div className="max-w-4xl mx-auto p-8 pt-16">
                    <div className="flex items-center gap-2 mb-12 border-b border-zinc-900 pb-4">
                        <BookOpen className="w-5 h-5 text-purple-400" />
                        <h2 className="text-xl font-bold uppercase tracking-wider text-zinc-400">Transcript</h2>
                    </div>

                    <div className="space-y-12">
                        {podcastData.script?.map((segment, i) => (
                            <div key={i} className={`flex gap-6 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-[${i * 100}ms]`}>
                                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold ${segment.speaker === 'Alex' ? 'bg-blue-500/10 text-blue-400' : 'bg-green-500/10 text-green-400'}`}>
                                    <User className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`font-black uppercase tracking-tighter text-xs ${segment.speaker === 'Alex' ? 'text-blue-400' : 'text-green-400'}`}>
                                            {segment.speaker}
                                        </span>
                                        {segment.speaker === 'Jamie' && (
                                            <span className="text-[10px] bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded border border-green-500/20 font-bold">EXPERT</span>
                                        )}
                                    </div>
                                    <p className="text-xl text-zinc-300 leading-relaxed font-serif tracking-wide italic">
                                        "{segment.text}"
                                    </p>
                                </div>
                            </div>
                        ))}
                        {(!podcastData.script || podcastData.script.length === 0) && (
                            <p className="text-center text-zinc-500 py-12">No script generated for this podcast yet.</p>
                        )}
                    </div>
                </div>

                {/* Bottom Credits */}
                <div className="p-12 text-center text-zinc-600 text-sm">
                    Generated with Mosaic AI Podcast Engine • Powered by Gemini 1.5 Flash & OpenAI TTS
                </div>
            </div>

            <FileViewerPanel 
                isOpen={showFiles}
                onClose={() => setShowFiles(false)}
                files={podcastData.originalFiles}
                title="Source Material"
            />
        </div>
    );
}
