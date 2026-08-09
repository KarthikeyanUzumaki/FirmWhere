import React from 'react';
import { ShieldCheck, Cpu, RefreshCw, Layers, ArrowRight } from 'lucide-react';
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
  const scrollToSection = (id: string) => {
    if (activeView !== 'landing') {
      setActiveView('landing');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isLanding = activeView === 'landing';

  return (
    <header className="h-16 bg-bg-surface/90 backdrop-blur-md border-b border-border flex items-center justify-between px-4 sm:px-8 sticky top-0 z-40 select-none">
      {/* LEFT: Logo / Wordmark */}
      <div className="flex items-center space-x-6">
        <button 
          onClick={() => {
            setActiveView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          className="flex items-center space-x-2.5 text-white hover:opacity-90 transition text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-tech-blue/20 border border-tech-blue/40 flex items-center justify-center text-tech-blue group-hover:border-tech-blue/60 transition">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">FirmWhere</span>
        </button>

        {!isLanding && currentProject && (
          <div className="hidden lg:flex items-center space-x-2 text-xs font-sans text-gray-400 pl-4 border-l border-border">
            <span>Board:</span>
            <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-bg-elevated border border-border rounded text-gray-200">
              <Cpu className="w-3.5 h-3.5 text-tech-blue" />
              <span className="font-medium font-mono text-[11px]">{currentProject.mcuTarget}</span>
            </div>
            <span className="text-gray-500 font-mono text-[11px]">{currentProject.boardRevision}</span>
          </div>
        )}
      </div>

      {/* CENTER: Horizontal Navigation for Landing Page */}
      {isLanding && (
        <nav className="hidden md:flex items-center space-x-8 text-xs font-medium text-gray-300">
          <button 
            onClick={() => scrollToSection('product')}
            className="hover:text-white transition"
          >
            Product
          </button>
          <button 
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-white transition"
          >
            How it works
          </button>
          <button 
            onClick={() => scrollToSection('validation')}
            className="hover:text-white transition"
          >
            Validation
          </button>
          <button 
            onClick={() => scrollToSection('supported-boards')}
            className="hover:text-white transition"
          >
            Supported Boards
          </button>
        </nav>
      )}

      {/* RIGHT: CTAs & Actions */}
      <div className="flex items-center space-x-3">
        {!isLanding && (
          <div className="hidden md:flex items-center space-x-1.5 text-xs text-gray-400 px-2.5 py-1 bg-bg-elevated border border-border rounded">
            <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-status-success' : 'bg-status-warning'}`} />
            <span>{isBackendConnected ? 'Analysis ready' : 'Sample preview'}</span>
          </div>
        )}

        <button
          onClick={onLoadDemo}
          className="px-3.5 py-2 text-xs font-medium text-gray-200 hover:text-white bg-bg-elevated hover:bg-border border border-border rounded-lg flex items-center space-x-1.5 transition"
        >
          <Layers className="w-3.5 h-3.5 text-tech-blue" />
          <span>Try Sample Project</span>
        </button>

        {isLanding ? (
          <button
            onClick={() => setActiveView('upload')}
            className="px-4 py-2 text-xs font-semibold text-white bg-tech-blue hover:bg-blue-600 rounded-lg flex items-center space-x-1.5 transition shadow-md shadow-tech-blue/20"
          >
            <span>Check a Project</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="px-4 py-2 text-xs font-semibold text-white bg-tech-blue hover:bg-blue-600 rounded-lg flex items-center space-x-1.5 transition shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Checking...' : 'Check Project'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
