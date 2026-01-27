"use client";

import { PropertyData } from "@/types/property";
import Image from "next/image";
import { Building2, MapPin, TrendingUp, Users, CheckCircle2 } from "lucide-react";
import { motion, Variants } from "framer-motion";

interface SectionProps {
    data: PropertyData;
}

const container: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const item: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", damping: 20 } }
};

export function VideoSectionView({ data }: SectionProps) {
    const video = data.videoSection;
    if (!video) return <EmptyPlaceholder title="Video Tour" />;
    
    // Simple check for YouTube embed format or raw URL conversion could go here. 
    // For now assuming correct embed URL or standard MP4.
    const isEmbed = video.videoUrl.includes('youtube.com/embed') || video.videoUrl.includes('player.vimeo.com');

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true }} 
            variants={container} 
            className="rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
            <div className="aspect-video relative bg-black">
               {isEmbed ? (
                    <iframe src={video.videoUrl} className="absolute inset-0 w-full h-full" allowFullScreen />
               ) : (
                    <video src={video.videoUrl} controls className="absolute inset-0 w-full h-full" poster={video.thumbnailUrl} />
               )}
            </div>
            {(video.title || video.description) && (
                <div className="p-8">
                    <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{video.title}</h3>
                    <p className="text-zinc-600 dark:text-zinc-400">{video.description}</p>
                </div>
            )}
        </motion.div>
    );
}

export function HeroSectionView({ data }: SectionProps) {
    const hero = data.herosection || { title: data.addressSingle || "Property Name", subtitle: "Offering Memorandum" };
    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="relative h-[60vh] md:h-[70vh] rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl group"
        >
            {data.imageUrl ? (
                <>
                    <Image src={data.imageUrl} alt="Hero" fill className="object-cover transition-transform duration-[10s] group-hover:scale-110" priority />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                </>
            ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-zinc-950 flex items-center justify-center">
                    <Building2 className="w-32 h-32 text-white/10" />
                </div>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 flex flex-col items-center text-center">
                <motion.h1 
                    initial={{ y: 20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }} 
                    transition={{ delay: 0.2 }}
                    className="text-4xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-2xl tracking-tight"
                >
                    {hero.title}
                </motion.h1>
                <motion.div 
                    initial={{ y: 20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }} 
                    transition={{ delay: 0.4 }}
                    className="inline-block px-6 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20"
                >
                    <p className="text-lg md:text-xl text-white font-light tracking-wide">{hero.subtitle}</p>
                </motion.div>
            </div>
        </motion.div>
    );
}

export function SponsorOverviewView({ data }: SectionProps) {
    const sponsor = data.sponsoroverview;
    if (!sponsor) return <EmptyPlaceholder title="Sponsor Overview" />;

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true, margin: "-100px" }}
            variants={container}
            className="p-8 md:p-12 bg-white dark:bg-zinc-900/50 backdrop-blur-sm rounded-3xl border border-zinc-200 dark:border-zinc-800/50 shadow-xl"
        >
            <div className="flex flex-col md:flex-row gap-12">
                <div className="flex-1">
                    <motion.div variants={item} className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-blue-500/10 rounded-xl">
                            <Users className="w-6 h-6 text-blue-500" />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold">{sponsor.title || "Sponsor Overview"}</h2>
                    </motion.div>
                    
                    <motion.div variants={item} className="prose prose-lg dark:prose-invert text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap">
                        {sponsor.description}
                    </motion.div>
                </div>

                {sponsor.team && sponsor.team.length > 0 && (
                    <div className="flex-1 space-y-6">
                        <motion.h3 variants={item} className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6">Execution Team</motion.h3>
                        {sponsor.team.map((member, idx) => (
                            <motion.div 
                                key={idx} 
                                variants={item}
                                className="flex gap-5 p-5 rounded-2xl bg-white dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700/50 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="w-16 h-16 bg-zinc-200 dark:bg-zinc-700 rounded-xl flex items-center justify-center shrink-0 overflow-hidden relative shadow-inner">
                                    {member.image ? 
                                        <Image src={member.image} alt={member.name} fill className="object-cover" /> : 
                                        <span className="text-xl font-bold text-zinc-400">{member.name[0]}</span>
                                    }
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white truncate">{member.name}</h3>
                                    <p className="text-blue-500 font-medium mb-1 text-sm">{member.role}</p>
                                    <p className="text-xs text-zinc-500 line-clamp-2">{member.bio}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export function FinancialHighlightsView({ data }: SectionProps) {
    const fin = data.financialhighlights;
    if (!fin) return <EmptyPlaceholder title="Financial Highlights" />;

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true }}
            variants={container}
            className="p-8 md:p-12 bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden"
        >
             {/* Background Decoration */}
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
             
            <motion.div variants={item} className="relative z-10 flex items-center gap-3 mb-10">
                <div className="p-3 bg-green-500/10 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Financial Highlights</h2>
            </motion.div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12 relative z-10">
                {fin.metrics.map((m, i) => (
                    <motion.div 
                        key={i} 
                        variants={item}
                        whileHover={{ y: -5 }}
                        className="p-6 bg-zinc-800/50 backdrop-blur-md rounded-2xl text-center border border-zinc-700/50 hover:border-green-500/30 transition-colors group"
                    >
                        <p className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wide group-hover:text-green-400 transition-colors">{m.label}</p>
                        <p className="text-2xl md:text-3xl font-bold text-white mb-1 group-hover:scale-105 transition-transform">{m.value}</p>
                        {m.subtext && <p className="text-xs text-zinc-500 mt-2">{m.subtext}</p>}
                    </motion.div>
                ))}
            </div>
            
            <motion.div variants={item} className="relative z-10 bg-zinc-800/30 p-8 rounded-2xl border border-zinc-700/30">
                <p className="text-zinc-300 whitespace-pre-wrap leading-relaxed">{fin.summary}</p>
            </motion.div>
        </motion.div>
    );
}

export function LocationAdvantageView({ data }: SectionProps) {
    const loc = data.locationadvantage;
    const stats = data.neighborhoodStats;
    if (!loc) return <EmptyPlaceholder title="Location" />;

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true }}
            variants={container}
            className="p-8 md:p-12 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden"
        >
            <div className="flex flex-col lg:flex-row gap-12">
                <div className="flex-1 order-2 lg:order-1">
                    <motion.div variants={item} className="flex items-center gap-3 mb-8">
                        <div className="p-3 bg-red-500/10 rounded-xl">
                            <MapPin className="w-6 h-6 text-red-500" />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold">{loc.title}</h2>
                    </motion.div>
                    
                    <motion.p variants={item} className="text-lg text-zinc-600 dark:text-zinc-300 mb-8 leading-relaxed">
                        {loc.description}
                    </motion.p>
                    
                    <div className="space-y-4 mb-8">
                        {loc.points.map((p, i) => (
                            <motion.div key={i} variants={item} className="flex items-start gap-4 p-4 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                <span className="text-zinc-700 dark:text-zinc-300">{p}</span>
                            </motion.div>
                        ))}
                    </div>

                    {stats && (
                        <div className="grid grid-cols-2 gap-4">
                            {stats.walkScore && (
                                <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-center">
                                    <div className="text-2xl font-bold text-zinc-900 dark:text-white">{stats.walkScore}</div>
                                    <div className="text-xs text-zinc-500 uppercase">Walk Score</div>
                                </div>
                            )}
                            {stats.transitScore && (
                                <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-center">
                                    <div className="text-2xl font-bold text-zinc-900 dark:text-white">{stats.transitScore}</div>
                                    <div className="text-xs text-zinc-500 uppercase">Transit Score</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                {loc.mapUrl && (
                    <motion.div variants={item} className="flex-1 order-1 lg:order-2">
                         <div className="aspect-[4/3] bg-zinc-100 dark:bg-zinc-800 rounded-3xl relative overflow-hidden shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500 border-4 border-white dark:border-zinc-700">
                             <Image src={loc.mapUrl} alt="Map" fill className="object-cover" />
                             {/* Map Marker overlay simulation */}
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <div className="w-4 h-4 bg-blue-500 rounded-full animate-ping absolute" />
                                <div className="w-4 h-4 bg-blue-500 rounded-full relative border-2 border-white shadow-lg" />
                             </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}

export function AssetOverviewView({ data }: SectionProps) {
    const overview = data.assetoverview || { description: data.description || "No description available.", highlights: data.features || [] };

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true }}
            variants={container}
            className="p-8 md:p-12 bg-gradient-to-br from-indigo-50 to-white dark:from-zinc-900 dark:to-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl"
        >
            <motion.h2 variants={item} className="text-2xl md:text-3xl font-bold mb-8 text-indigo-950 dark:text-white">Property Overview</motion.h2>
            
            <div className="columns-1 md:columns-2 gap-12 mb-12">
                <motion.div variants={item} className="prose prose-lg dark:prose-invert text-zinc-600 dark:text-zinc-400 break-inside-avoid-column leading-relaxed">
                    <p className="whitespace-pre-wrap">{overview.description}</p>
                </motion.div>
            </div>
            
            <motion.div variants={item}>
                <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                    <span className="w-8 h-1 bg-indigo-500 rounded-full" />
                    Key Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {overview.highlights.map((feat, i) => (
                        <motion.div 
                            key={i} 
                            whileHover={{ scale: 1.02 }}
                            className="flex items-center gap-3 p-4 bg-white dark:bg-zinc-800 rounded-xl border border-indigo-100 dark:border-zinc-700 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all cursor-default"
                        >
                            <div className="w-2 h-2 rounded-full bg-indigo-500" />
                            <span className="font-medium text-zinc-700 dark:text-zinc-200">{feat}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </motion.div>
    );
}

function EmptyPlaceholder({ title }: { title: string }) {
    return (
        <div className="p-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 bg-zinc-50 dark:bg-zinc-900/50 animate-pulse">
            <p className="mb-2 font-bold text-lg">{title}</p>
            <p className="text-sm">No data generated for this section yet.</p>
        </div>
    );
}

// ... imports

export function PropertyGalleryView({ data }: SectionProps) {
    // Merge explicit images and assets, removing duplicates
    const rawImages = data.images || [];
    const assetImages = data.assets?.map(a => a.url) || [];
    const images = Array.from(new Set([...rawImages, ...assetImages]));

    if (images.length === 0) return <EmptyPlaceholder title="Property Gallery" />;

    return (
        <motion.div 
            initial="hidden" 
            whileInView="show" 
            viewport={{ once: true }}
            variants={container}
            className="p-8 md:p-12 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden"
        >
            <motion.div variants={item} className="mb-8">
                 <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white">Property Gallery</h2>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((img, i) => (
                    <motion.div 
                        key={i} 
                        variants={item}
                        className={`relative rounded-2xl overflow-hidden shadow-sm group ${i === 0 ? 'md:col-span-2 md:row-span-2 aspect-video md:aspect-auto h-full min-h-[300px]' : 'aspect-square'}`}
                    >
                        <Image src={img} alt={`Gallery ${i}`} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}

// ...

export default function SectionRenderer({ section, data }: { section: string, data: PropertyData }) {
    switch (section) {
        case 'HeroSection': return <HeroSectionView data={data} />;
        case 'SponsorOverview': return <SponsorOverviewView data={data} />;
        case 'FinancialHighlights': return <FinancialHighlightsView data={data} />;
        case 'LocationAdvantage': return <LocationAdvantageView data={data} />;
        case 'AssetOverview': return <AssetOverviewView data={data} />;
        case 'VideoSection': return <VideoSectionView data={data} />;
        case 'PropertyGallery': return <PropertyGalleryView data={data} />;
        default:
            return (
// ...
                <div className="p-12 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 opacity-50">
                    <h2 className="text-xl font-bold mb-2">{section}</h2>
                    <p className="text-sm text-zinc-500">This section type is not yet implemented or is custom.</p>
                </div>
            );
    }
}
