"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useWallet } from "@/context/WalletContext";
import Header from "@/components/Header";
import Image from "next/image";

interface LeaseProject {
    id: string;
    propertyName: string;
    address: string;
    leases: { id: string; date: string; tenant: string }[];
}

export default function LeaseDashboard() {
    const { isConnected, connect, address } = useWallet();
    const [projects, setProjects] = useState<LeaseProject[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNewProjectModal, setShowNewProjectModal] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");
    const [newProjectAddress, setNewProjectAddress] = useState("");

    // Mock Data Load (Replace with API fetch to get grouped records)
    useEffect(() => {
        // In a real app, we'd fetch "/api/projects" which groups leases by property
        // For now, we simulate this by fetching all records and grouping them locally
        const fetchProjects = async () => {
             try {
                 const res = await fetch("/api/microsite/list"); // We might need to create this or use existing list logic
                 // Since we don't have a list endpoint yet, let's use the filesystem db approach we know or just show empty state + create
                 // Actually, we can fetch from the same logic as MicrositeList but filtered for Leases
                 // Let's assume for this step we start fresh or mock for UI demo
                 setProjects([
                     { 
                         id: "1", 
                         propertyName: "Tech Hub Tower", 
                         address: "555 Market St, SF", 
                         leases: [] 
                     }
                 ]);
                 setLoading(false);
             } catch (e) {
                 setLoading(false);
             }
        };
        fetchProjects();
    }, []);

    const handleCreateProject = () => {
        const newProj: LeaseProject = {
            id: Date.now().toString(),
            propertyName: newProjectName,
            address: newProjectAddress,
            leases: []
        };
        setProjects([...projects, newProj]);
        setShowNewProjectModal(false);
        setNewProjectName("");
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-white font-sans">
            <Header />
            
            <main className="max-w-6xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">Lease Portfolio</h1>
                        <p className="text-zinc-500">Manage your properties and analyze lease agreements.</p>
                    </div>
                    <button 
                        onClick={() => setShowNewProjectModal(true)}
                        className="bg-mosaic-green text-black px-6 py-3 rounded-xl font-bold hover:bg-green-400 transition-colors flex items-center gap-2"
                    >
                        <span>+</span> New Property
                    </button>
                </div>

                {loading ? (
                    <div className="text-zinc-500">Loading projects...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map(project => (
                            <Link href={`/lease/property/${project.id}?name=${encodeURIComponent(project.propertyName)}`} key={project.id}>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-mosaic-green/50 transition-all hover:translate-y-[-2px] group cursor-pointer h-full flex flex-col">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center text-2xl group-hover:bg-zinc-700 transition-colors">
                                            🏢
                                        </div>
                                        <span className="bg-zinc-800 text-zinc-400 text-xs px-2 py-1 rounded">
                                            {project.leases.length} Leases
                                        </span>
                                    </div>
                                    
                                    <h3 className="text-xl font-bold mb-1 group-hover:text-mosaic-green transition-colors">{project.propertyName}</h3>
                                    <p className="text-sm text-zinc-500 mb-8">{project.address}</p>

                                    <div className="mt-auto pt-6 border-t border-zinc-800/50">
                                         <p className="text-xs text-zinc-400 font-medium uppercase tracking-wide">Latest Activity</p>
                                         {project.leases.length > 0 ? (
                                             <p className="text-sm text-zinc-300 mt-2">Analyzed {project.leases[0].tenant} • {project.leases[0].date}</p>
                                         ) : (
                                             <p className="text-sm text-zinc-600 mt-2 italic">No leases uploaded yet</p>
                                         )}
                                    </div>
                                </div>
                            </Link>
                        ))}
                        
                        {/* Empty State Helper */}
                        {projects.length === 0 && (
                            <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-2xl">
                                <p className="text-zinc-500 mb-4">No properties found.</p>
                                <button onClick={() => setShowNewProjectModal(true)} className="text-mosaic-green hover:underline">Create your first property</button>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Create Modal */}
            {showNewProjectModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full">
                        <h2 className="text-2xl font-bold mb-6">Add New Property</h2>
                        
                        <div className="space-y-4 mb-8">
                            <div>
                                <label className="block text-sm text-zinc-400 mb-1">Property Name</label>
                                <input 
                                    autoFocus
                                    value={newProjectName}
                                    onChange={(e) => setNewProjectName(e.target.value)}
                                    placeholder="e.g. 555 Market Street"
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-3 text-white focus:border-mosaic-green outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-zinc-400 mb-1">Address / Location</label>
                                <input 
                                    value={newProjectAddress}
                                    onChange={(e) => setNewProjectAddress(e.target.value)}
                                    placeholder="City, State"
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-3 text-white focus:border-mosaic-green outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button 
                                onClick={() => setShowNewProjectModal(false)}
                                className="flex-1 py-3 rounded-lg font-medium hover:bg-zinc-800 transition-colors text-zinc-400"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleCreateProject}
                                disabled={!newProjectName}
                                className="flex-1 py-3 bg-mosaic-green text-black rounded-lg font-bold hover:bg-green-400 transition-colors disabled:opacity-50"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
