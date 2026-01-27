"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PropertyData } from "@/types/property";
import FileViewerPanel from "@/components/FileViewerPanel";
import SectionRenderer from "@/components/MicrositeBuilder/SectionRenderer";

function formatCurrency(amount: number | null, currency: string | null) {
  if (!amount) return "Price Upon Request";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function Microsite() {
  const { id } = useParams();
  const [data, setData] = useState<PropertyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [showFiles, setShowFiles] = useState(false);

  useEffect(() => {
    fetch(`/api/microsite/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((record) => {
        setData(record.data);
        if (record.data.images?.length > 0) {
            setActiveImage(record.data.images[0]);
        } else if (record.data.imageUrl) {
            setActiveImage(record.data.imageUrl);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">Property Not Found</div>;
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white selection:bg-mosaic-blue/20 transition-colors duration-300">

      <div className={`transition-all duration-300 ${showFiles ? 'md:mr-[50vw] lg:mr-[45vw]' : 'mr-0'}`}>
      
      <div className="absolute top-0 left-0 p-6 z-20 flex items-center gap-4">
        <Link href="/?view=main" className="w-10 h-10 rounded-full bg-zinc-900/50 border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition-colors">
            <span className="text-zinc-400">←</span>
        </Link>
        <div className="relative w-40 h-12">
            <Image src="/logo-dark.png" alt="Mosaic AI" fill className="object-cover" />
        </div>
      </div>

      {/* Action Buttons in Header */}
      <div className="absolute top-6 right-6 z-50 flex gap-3">
        <Link 
            href={`/site/${id}/edit`}
            className="px-6 py-2.5 rounded-full text-sm font-bold bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-white/20 backdrop-blur-xl"
        >
            <span className="text-lg">✨</span> Edit Site
        </Link>
        {data.originalFiles && data.originalFiles.length > 0 && (
             <button
                 onClick={() => setShowFiles(!showFiles)}
                 className={`px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border transition-all flex items-center gap-2 ${showFiles ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/20' : 'bg-black/50 text-white/70 border-white/10 hover:bg-black/70 hover:text-white'}`}
             >
                 <span className="text-lg">📄</span> 
                 {showFiles ? "Close Source" : "View Source Docs"}
             </button>
        )}
      </div>

      {/* Dynamic Content Rendering check */}
      {data.config && data.config.length > 0 ? (
          <div className="w-full bg-zinc-950">
              {data.config
                .filter(c => c.visible)
                .sort((a, b) => a.priority - b.priority)
                .map((configItem) => (
                  <div key={configItem.section} id={configItem.section}>
                      <SectionRenderer section={configItem.section} data={data} />
                  </div>
              ))}
          </div>
      ) : (
          // Legacy Fallback Layout
          <>
              {/* Hero Section */}
              <section className="relative h-[80vh] w-full overflow-hidden">
                {activeImage ? (
                   <Image
                     src={activeImage}
                     alt="Property Hero"
                     fill
                     className="object-cover"
                     priority
                   />
                ) : (
                    <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
                        <span className="text-zinc-700 font-bold text-4xl">No Image Available</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent" />
                
                <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 max-w-7xl mx-auto">
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                    <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tighter text-white drop-shadow-sm">
                      {data.address || "Exclusive Property"}
                    </h1>
                    <p className="text-2xl md:text-3xl font-light text-zinc-300 mb-6">
                      {formatCurrency(data.price, data.currency)}
                    </p>
                    
                    <div className="flex gap-8 text-sm md:text-base font-medium tracking-widest uppercase text-zinc-400">
                       {data.bedrooms && <span>{data.bedrooms} Beds</span>}
                       {data.bathrooms && <span>{data.bathrooms} Baths</span>}
                       {data.sqft && <span>{data.sqft.toLocaleString()} Sq.Ft.</span>}
                    </div>
                  </motion.div>
                </div>
              </section>

              <div className={`max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 gap-16 ${showFiles ? '' : 'lg:grid-cols-12'}`}>
                
                {/* Main Content */}
                <div className="lg:col-span-8 space-y-20">
                    
                    {/* Description */}
                    <motion.section initial="hidden" whileInView="show" viewport={{ once: true }} variants={container}>
                        <motion.h2 variants={item} className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-6">Overview</motion.h2>
                        <motion.div variants={item} className="prose prose-invert prose-lg leading-relaxed max-w-none text-zinc-300">
                            <p>{data.description}</p>
                        </motion.div>
                    </motion.section>

                    {/* Investment Highlights */}
                    {data.investmentHighlights && data.investmentHighlights.length > 0 && (
                        <motion.section initial="hidden" whileInView="show" viewport={{ once: true }} variants={container} className="bg-zinc-900/30 p-8 rounded-2xl border border-zinc-800 shadow-none">
                            <motion.h2 variants={item} className="text-xl font-medium text-white mb-8 border-l-4 border-mosaic-green pl-4">Investment Highlights</motion.h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {data.investmentHighlights.map((highlight, i) => (
                                    <motion.div key={i} variants={item} className="flex gap-3 items-start">
                                        <span className="text-mosaic-green mt-1">✦</span>
                                        <span className="text-zinc-300">{highlight}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.section>
                    )}

                    {/* Property Facts Grid */}
                     {data.propertyFacts && Object.keys(data.propertyFacts).length > 0 && (
                        <motion.section initial="hidden" whileInView="show" viewport={{ once: true }} variants={container}>
                             <motion.h2 variants={item} className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-8">Property Facts</motion.h2>
                             <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-12 border-t border-zinc-800 pt-8">
                                 {Object.entries(data.propertyFacts).map(([key, value], i) => (
                                     <motion.div key={i} variants={item}>
                                         <span className="block text-zinc-500 text-xs uppercase mb-1">{key}</span>
                                         <span className="block text-zinc-200 font-medium">{value}</span>
                                     </motion.div>
                                 ))}
                             </div>
                        </motion.section>
                     )}

                    {/* Features List (Fallback if facts missing or supplementary) */}
                     {(!data.propertyFacts || Object.keys(data.propertyFacts).length === 0) && data.features && (
                         <section>
                            <h3 className="text-xl font-semibold mb-6 text-white">Features</h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {data.features.map((feature, i) => (
                                <li key={i} className="flex items-center gap-3 text-zinc-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                    {feature}
                                </li>
                                ))}
                            </ul>
                         </section>
                     )}

                    {/* Image Gallery */}
                    {data.images && data.images.length > 1 && (
                        <section>
                            <h2 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-8">Gallery</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {data.images.map((img, i) => (
                                    <div 
                                        key={i} 
                                        className={`relative aspect-square cursor-pointer rounded-xl overflow-hidden group ${activeImage === img ? 'ring-2 ring-blue-500' : ''}`}
                                        onClick={() => setActiveImage(img)}
                                    >
                                        <Image src={img} alt={`Gallery ${i}`} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                </div>

                {/* Sidebar */}
                <div className="lg:col-span-4 space-y-12">
                    
                    {/* Agent Card */}
                    <div className="sticky top-12">
                        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-none">
                            <div className="w-16 h-16 rounded-full bg-zinc-800 mb-6 flex items-center justify-center text-2xl font-bold text-zinc-200">
                                {data.agentName ? data.agentName.charAt(0) : "A"}
                            </div>
                            <h3 className="text-xl font-bold mb-1 text-white">{data.agentName || "Listing Agent"}</h3>
                            <p className="text-zinc-500 text-sm mb-6">Premium Agent</p>
                            
                            <div className="space-y-4 text-sm text-zinc-400">
                                {data.agentContact && (
                                     <p className="flex items-center gap-3">
                                        <span className="text-zinc-500">📞</span>
                                        {data.agentContact}
                                     </p>
                                )}
                                <p className="flex items-center gap-3">
                                    <span className="text-zinc-500">✉️</span>
                                     Request Information
                                </p>
                            </div>

                            <button className="w-full mt-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors">
                                Schedule Viewing
                            </button>
                            <button 
                                onClick={() => {
                                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
                                    const downloadAnchorNode = document.createElement('a');
                                    downloadAnchorNode.setAttribute("href",     dataStr);
                                    downloadAnchorNode.setAttribute("download", `property_data_${data.address || 'export'}.json`);
                                    document.body.appendChild(downloadAnchorNode);
                                    downloadAnchorNode.click();
                                    downloadAnchorNode.remove();
                                }}
                                className="w-full mt-3 py-4 bg-zinc-800 border border-zinc-700 text-white font-medium rounded-xl hover:bg-zinc-700 transition-colors"
                            >
                                Download Brochure (JSON)
                            </button>
                        </div>
                    </div>

                </div>

              </div>
          </>
      )}
      </div>


      <FileViewerPanel 
          isOpen={showFiles}
          onClose={() => setShowFiles(false)}
          files={data.originalFiles}
          title="Listing Documents"
      />
    </div>
  );
}
