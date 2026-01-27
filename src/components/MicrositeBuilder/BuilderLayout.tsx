"use client";

import { useState, useEffect } from "react";
import { PropertyData, SiteConfigItem } from "@/types/property";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { GripVertical, Eye, EyeOff, LayoutTemplate, Sparkles, Loader2 } from "lucide-react";
import SectionRenderer from "./SectionRenderer";

interface BuilderLayoutProps {
    data: PropertyData;
    onUpdate: (newData: PropertyData) => void;
    onEnrich?: () => Promise<void>;
}

export default function BuilderLayout({ data, onUpdate, onEnrich }: BuilderLayoutProps) {
    const [config, setConfig] = useState<SiteConfigItem[]>(data.config || []);
    const [selectedSection, setSelectedSection] = useState<string>(config[0]?.section || "");
    const [activeTab, setActiveTab] = useState<'structure' | 'design'>('structure');
    const [enriching, setEnriching] = useState(false);

    useEffect(() => {
        if (data.config) {
            setConfig(data.config.sort((a, b) => a.priority - b.priority));
        }
    }, [data.config]);

    const handleEnrichClick = async () => {
        if (!onEnrich) return;
        setEnriching(true);
        try {
            await onEnrich();
        } finally {
            setEnriching(false);
        }
    };

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        const items = Array.from(config);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        // Update priorities based on new index
        const updatedItems = items.map((item, index) => ({
            ...item,
            priority: index + 1
        }));

        setConfig(updatedItems);
        onUpdate({ ...data, config: updatedItems });
    };

    const toggleVisibility = (sectionName: string) => {
        const updatedItems = config.map(item => 
            item.section === sectionName ? { ...item, visible: !item.visible } : item
        );
        setConfig(updatedItems);
        onUpdate({ ...data, config: updatedItems });
    };

    return (
        <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
            {/* Sidebar: Outline & Config */}
            <div className="w-80 border-r border-zinc-800 flex flex-col bg-zinc-900/50 backdrop-blur-xl">
                <div className="flex border-b border-zinc-800">
                    <button 
                        onClick={() => setActiveTab('structure')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'structure' ? 'text-white border-b-2 border-blue-500 bg-zinc-800/50' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/20'}`}
                    >
                        Structure
                    </button>
                    <button 
                        onClick={() => setActiveTab('design')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'design' ? 'text-white border-b-2 border-blue-500 bg-zinc-800/50' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/20'}`}
                    >
                        Design
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {activeTab === 'structure' ? (
                        <>
                            <div className="mb-6 px-2 flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold flex items-center gap-2 text-sm text-zinc-400 mb-1">
                                        <LayoutTemplate className="w-4 h-4" />
                                        Sections
                                    </h2>
                                    <p className="text-xs text-zinc-600">Drag to reorder.</p>
                                </div>
                                {onEnrich && (
                                    <button 
                                        onClick={handleEnrichClick}
                                        disabled={enriching}
                                        title="Auto-Enrich with Web Data"
                                        className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500/20 transition-colors disabled:opacity-50"
                                    >
                                        {enriching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    </button>
                                )}
                            </div>
                            <DragDropContext onDragEnd={handleDragEnd}>
                                <Droppable droppableId="site-config">
                                    {(provided) => (
                                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                            {config.map((item, index) => (
                                                <Draggable key={item.section} draggableId={item.section} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            className={`p-3 rounded-lg border flex items-center gap-3 transition-colors ${
                                                                selectedSection === item.section 
                                                                    ? 'bg-blue-500/10 border-blue-500/50 shadow-sm' 
                                                                    : 'bg-zinc-800/40 border-zinc-800 hover:bg-zinc-800/80'
                                                            } ${snapshot.isDragging ? 'shadow-xl z-50 ring-2 ring-blue-500 bg-zinc-800' : ''}`}
                                                            onClick={() => setSelectedSection(item.section)}
                                                        >
                                                            <div {...provided.dragHandleProps} className="cursor-grab hover:text-white text-zinc-600 px-1">
                                                                <GripVertical className="w-4 h-4" />
                                                            </div>
                                                            
                                                            <div className="flex-1 min-w-0">
                                                                <p className={`text-sm font-medium truncate ${!item.visible && 'text-zinc-500 line-through decoration-zinc-600'}`}>
                                                                    {item.title || item.section}
                                                                </p>
                                                            </div>

                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleVisibility(item.section);
                                                                }}
                                                                className={`p-1.5 rounded-md hover:bg-zinc-700/50 transition-colors ${item.visible ? 'text-zinc-400 hover:text-white' : 'text-zinc-600'}`}
                                                            >
                                                                {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                            </button>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        </>
                    ) : (
                        <div className="space-y-8 px-2 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div>
                                <h3 className="text-xs font-bold uppercase text-zinc-500 mb-4 tracking-wider">Visual Theme</h3>
                                <div className="grid grid-cols-1 gap-3">
                                    {['modern', 'classic', 'minimal'].map((t) => (
                                        <button
                                            key={t}
                                            onClick={() => onUpdate({ ...data, theme: t as any })}
                                            className={`p-4 rounded-xl border text-left transition-all group ${
                                                (data.theme || 'modern') === t 
                                                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 border-blue-400 text-white shadow-lg shadow-blue-900/20' 
                                                    : 'bg-zinc-800/40 border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:border-zinc-600 hover:text-zinc-200'
                                            }`}
                                        >
                                            <span className="capitalize font-bold text-sm block mb-1">{t}</span>
                                            <span className={`text-xs ${
                                                (data.theme || 'modern') === t ? 'text-blue-100' : 'text-zinc-500 group-hover:text-zinc-400'
                                            }`}>
                                                {t === 'modern' ? 'Glassmorphism & Gradients' : (t === 'classic' ? 'Clean & Professional' : 'Simple & Typography focused')}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-bold uppercase text-zinc-500 mb-4 tracking-wider">Brand Color</h3>
                                <div className="grid grid-cols-5 gap-3">
                                    {['#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#f59e0b', '#ec4899', '#06b6d4', '#6366f1', '#14b8a6', '#f43f5e'].map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => onUpdate({ ...data, primaryColor: color })}
                                            className={`w-full aspect-square rounded-full border-2 transition-all hover:scale-110 shadow-sm ${
                                                (data.primaryColor || '#3b82f6') === color ? 'border-white scale-110 ring-2 ring-white/20' : 'border-transparent'
                                            }`}
                                            style={{ backgroundColor: color }}
                                            title={color}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Preview Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-zinc-950/20">
                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-6xl mx-auto space-y-6">
                        {config
                            .filter(c => c.visible)
                            .map((item) => (
                                <div 
                                    key={item.section} 
                                    className={`relative transition-all duration-300 ${selectedSection === item.section ? 'ring-2 ring-blue-500/50 rounded-3xl scale-[1.01]' : 'opacity-80 hover:opacity-100'}`}
                                    onClick={() => setSelectedSection(item.section)}
                                >
                                    <SectionRenderer section={item.section} data={data} />
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
            
        </div>
    );
}
