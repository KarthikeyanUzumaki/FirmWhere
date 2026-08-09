import React from 'react';
import { ModalPortal } from './ModalPortal';

interface BrandLoadingModalProps {
  message?: string;
}

export const BrandLoadingModal: React.FC<BrandLoadingModalProps> = ({
  message = "Validating Hardware ↔ Firmware Configurations..."
}) => {
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[100] bg-[#07090C] flex flex-col items-center justify-center select-none font-sans overflow-hidden">
        
        {/* Soft Ambient Radial Background Aura */}
        <div className="absolute w-[500px] h-[500px] bg-tech-blue/20 rounded-full blur-[100px] animate-pulse-glow" />

        <div className="relative z-10 flex flex-col items-center space-y-7 text-center px-6">
          
          {/* ========================================================================= */}
          {/* LOGO DISPLAY: 3D FLIP GLASS CARDS WITH SHOCKWAVE PULSE                    */}
          {/* ========================================================================= */}
          <div className="relative flex items-center justify-center p-8">
            
            {/* Expanding Blue Shockwave Rings */}
            <div className="absolute inset-0 border border-tech-blue/60 rounded-3xl animate-shockwave pointer-events-none" />
            <div className="absolute inset-4 border border-tech-blue/30 rounded-3xl animate-shockwave [animation-delay:0.7s] pointer-events-none" />

            <div className="flex items-center gap-x-4 relative z-10">
              
              {/* F.png Glass Card (3D Flip In + Levitating Glow) */}
              <div className="animate-card-flip-f animate-fw-float-f p-4 bg-bg-surface/80 border border-tech-blue/40 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.35)] flex items-center space-x-2 backdrop-blur-md">
                <img 
                  src="/F.png" 
                  alt="FirmWhere F" 
                  className="h-14 sm:h-18 w-auto object-contain drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]" 
                />
                <span className="text-tech-blue font-anurati text-2xl sm:text-3xl font-extrabold tracking-[0.16em]">
                  IRM
                </span>
              </div>

              {/* Glowing Pulse Laser Spark between F and W */}
              <div className="w-10 h-1 bg-border rounded-full relative overflow-hidden shrink-0">
                <div className="absolute inset-y-0 w-5 bg-tech-blue rounded-full animate-cyber-shimmer shadow-[0_0_12px_#3B82F6]" />
              </div>

              {/* W.png Glass Card (3D Flip In + Levitating Glow) */}
              <div className="animate-card-flip-w animate-fw-float-w p-4 bg-bg-surface/80 border border-tech-blue/40 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.35)] flex items-center space-x-2 backdrop-blur-md">
                <img 
                  src="/W.png" 
                  alt="FirmWhere W" 
                  className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]" 
                />
                <span className="text-tech-blue font-anurati text-2xl sm:text-3xl font-extrabold tracking-[0.16em]">
                  HERE
                </span>
              </div>

            </div>
          </div>

          {/* Minimalist Message */}
          <div className="space-y-1.5 max-w-sm">
            <h3 className="text-sm font-semibold text-gray-200 tracking-wide">
              {message}
            </h3>
            <p className="text-[11px] font-mono text-tech-blue/90 uppercase tracking-widest">
              HARDWARE ↔ FIRMWARE MATCHING
            </p>
          </div>

          {/* Elegant Thin Glowing Progress Line */}
          <div className="w-56 h-1 bg-bg-surface border border-border rounded-full overflow-hidden relative shadow-inner">
            <div className="h-full bg-tech-blue rounded-full animate-cyber-shimmer shadow-[0_0_12px_#3B82F6]" />
          </div>

        </div>
      </div>
    </ModalPortal>
  );
};
