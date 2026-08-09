import React from 'react';
import { ModalPortal } from './ModalPortal';

interface BrandLoadingModalProps {
  message?: string;
}

export const BrandLoadingModal: React.FC<BrandLoadingModalProps> = ({
  message = "Validating Hardware ↔ Firmware..."
}) => {
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[100] bg-[#090B0E] flex flex-col items-center justify-center select-none font-sans overflow-hidden">
        
        {/* Soft Ambient Radial Background Glow */}
        <div className="absolute w-[450px] h-[450px] bg-tech-blue/15 rounded-full blur-[90px] animate-pulse-glow" />

        <div className="relative z-10 flex flex-col items-center space-y-6 text-center px-6">
          
          {/* ========================================================================= */}
          {/* SIMPLE & CREATIVE LOGO DISPLAY: F.png + Glowing Link + W.png              */}
          {/* ========================================================================= */}
          <div className="flex items-center gap-x-5 py-4 px-6 relative">
            
            {/* F.png (Hardware) */}
            <div className="flex items-center space-x-1.5 animate-fw-float-f">
              <img 
                src="/F.png" 
                alt="FirmWhere" 
                className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]" 
              />
              <span className="text-tech-blue font-anurati text-3xl sm:text-4xl font-extrabold tracking-[0.16em]">
                IRM
              </span>
            </div>

            {/* Creative Energy Dot Traveling Between F and W */}
            <div className="w-12 h-1 bg-border rounded-full relative overflow-hidden shrink-0">
              <div className="absolute top-0 bottom-0 w-4 bg-tech-blue rounded-full animate-cyber-shimmer shadow-[0_0_10px_#3B82F6]" />
            </div>

            {/* W.png (Firmware) */}
            <div className="flex items-center space-x-1.5 animate-fw-float-w">
              <img 
                src="/W.png" 
                alt="FirmWhere" 
                className="h-18 sm:h-22 w-auto object-contain drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]" 
              />
              <span className="text-tech-blue font-anurati text-3xl sm:text-4xl font-extrabold tracking-[0.16em]">
                HERE
              </span>
            </div>
          </div>

          {/* Minimalist Message */}
          <div className="space-y-1.5 max-w-sm">
            <p className="text-sm font-medium text-gray-200 tracking-wide">
              {message}
            </p>
            <p className="text-[11px] font-mono text-gray-400">
              Deterministic validation engine running
            </p>
          </div>

          {/* Elegant Thin Glowing Progress Line */}
          <div className="w-48 h-1 bg-bg-surface border border-border rounded-full overflow-hidden relative">
            <div className="h-full bg-tech-blue rounded-full animate-cyber-shimmer shadow-[0_0_10px_#3B82F6]" />
          </div>

        </div>
      </div>
    </ModalPortal>
  );
};
