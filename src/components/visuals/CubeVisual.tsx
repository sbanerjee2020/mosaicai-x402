import { motion } from "framer-motion";
import { IconLease, IconPodcast, IconOM, IconNetwork } from "./AgentIcons";

export function CubeVisual() {
    return (
        <div className="relative w-64 h-64 [perspective:1000px]">
             <motion.div
                className="w-full h-full relative [transform-style:preserve-3d]"
                animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
                {/* Front Face - Lease Analyst */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:translateZ(128px)] flex items-center justify-center group overflow-hidden">
                    <div className="w-32 h-32 opacity-80 group-hover:opacity-100 transition-opacity">
                        <IconLease />
                    </div>
                </div>
                
                {/* Right Face - Podcast */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:rotateY(90deg)translateZ(128px)] flex items-center justify-center overflow-hidden">
                     <div className="w-32 h-32 opacity-80">
                        <IconPodcast />
                     </div>
                </div>

                 {/* Back Face - OM Generator */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:translateZ(-128px)rotateY(180deg)] flex items-center justify-center overflow-hidden">
                     <div className="w-32 h-32 opacity-80">
                         <IconOM />
                     </div>
                </div>

                 {/* Left Face - Network/System */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:rotateY(-90deg)translateZ(128px)] flex items-center justify-center overflow-hidden">
                     <div className="w-32 h-32 opacity-80">
                         <IconNetwork />
                     </div>
                </div>

                {/* Top Face - Branding/Grid */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:rotateX(90deg)translateZ(128px)] flex items-center justify-center">
                     <div className="w-full h-full bg-[radial-gradient(circle_at_center,_rgba(204,255,0,0.1)_1px,_transparent_1px)] bg-[size:16px_16px]" />
                </div>

                {/* Bottom Face - Branding/Grid */}
                <div className="absolute inset-0 border border-lime-400/30 bg-lime-400/5 backdrop-blur-sm [transform:rotateX(-90deg)translateZ(128px)] flex items-center justify-center">
                     <div className="w-full h-full bg-[radial-gradient(circle_at_center,_rgba(204,255,0,0.1)_1px,_transparent_1px)] bg-[size:16px_16px]" />
                </div>
                
                {/* internal glowing core connection */}
                <div className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]">
                     {/* Cross-beams simulating connections */}
                     <div className="absolute w-[256px] h-[1px] bg-lime-400/20 [transform:rotateY(45deg)]" />
                     <div className="absolute w-[256px] h-[1px] bg-lime-400/20 [transform:rotateY(-45deg)]" />
                </div>
            </motion.div>
            
            {/* Ambient Glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-32 h-32 bg-lime-400/20 blur-3xl rounded-full animate-pulse" />
            </div>
        </div>
    );
}
