import React from 'react';
import { Cpu, ShieldCheck, Play, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { Project } from '../../types';

interface AppHeaderProps {
  currentProject: Project | null;
  activeView: string;
  setActiveView: (view: string) => void;
  isBackendConnected: boolean;
  onRunAnalysis: () => void;
  onLoadDemo: () => void;
  isAnalyzing: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentProject,
  activeView,
  setActiveView,
  isBackendConnected,
  onRunAnalysis,
  onLoadDemo,
  isAnalyzing
}) => {
  return (
    <header className="h-14 bg-bg-surface border-b border-border flex items-center justify-between px-4 sticky top-0 z-30 select-none">
      {/* Brand & Positioning */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={() => setActiveView('landing')} 
          className="flex items-center space-x-2 text-white hover:opacity-90 transition"
        >
          <div className="w-8 h-8 rounded bg-tech-blue/20 border border-tech-blue/40 flex items-center justify-center text-tech-cyan shadow-sm">
            <ShieldCheck className="w-5 h-5 text-tech-cyan" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-base tracking-wide text-white font-mono flex items-center gap-1.5">
              FirmWhere <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-tech-blue/20 text-tech-accent border border-tech-blue/30 rounded">v1.0 MVP</span>
            </span>
          </div>
        </button>

        <div className="h-5 w-px bg-border/80 hidden sm:block" />

        {/* MCU & Project Target Info */}
        {currentProject && (
          <div className="hidden sm:flex items-center space-x-2 text-xs font-mono">
            <span className="text-gray-400">Target:</span>
            <div className="flex items-center space-x-1 px-2 py-1 bg-bg-elevated border border-border rounded text-gray-200">
              <Cpu className="w-3.5 h-3.5 text-tech-accent" />
              <span className="font-semibold text-white">{currentProject.mcuTarget}</span>
              <span className="text-gray-500 text-[10px]">(LQFP64)</span>
            </div>
            <div className="px-2 py-1 bg-bg-elevated border border-border rounded text-gray-400">
              {currentProject.boardRevision}
            </div>
          </div>
        )}
      </div>

      {/* Connection status & CTA Controls */}
      <div className="flex items-center space-x-3">
        {/* Backend Connection Indicator */}
        <div className="hidden md:flex items-center space-x-1.5 text-[11px] font-mono px-2.5 py-1 bg-bg-elevated border border-border rounded">
          <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-status-success animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-gray-300">
            {isBackendConnected ? 'FastAPI Engine Connected' : 'Offline Demo Mode'}
          </span>
        </div>

        {/* Load Demo Button */}
        <button
          onClick={onLoadDemo}
          className="px-3 py-1.5 text-xs font-mono font-medium text-gray-300 hover:text-white bg-bg-elevated hover:bg-border/60 border border-border rounded flex items-center space-x-1.5 transition"
          title="Load Sample STM32 Hardware Mismatch Demo Project"
        >
          <Layers className="w-3.5 h-3.5 text-tech-cyan" />
          <span>Load STM32 Demo</span>
        </button>

        {/* Run Analysis Action */}
        <button
          onClick={onRunAnalysis}
          disabled={isAnalyzing}
          className="px-3.5 py-1.5 text-xs font-mono font-semibold text-white bg-tech-blue hover:bg-blue-600 border border-blue-500 rounded flex items-center space-x-1.5 shadow-sm transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? 'Analyzing...' : 'Run Analysis'}</span>
        </button>
      </div>
    </header>
  );
};
