import React, { useState } from 'react';
import { 
  ShieldCheck, Cpu, RefreshCw, Layers, ArrowRight, Menu, X,
  Home, LayoutDashboard, Code2, FolderKey, Network, AlertTriangle
} from 'lucide-react';
import { Project, AnalysisResult } from '../../types';

interface AppHeaderProps {
  currentProject: Project | null;
  analysisResult?: AnalysisResult | null;
  activeView: string;
  setActiveView: (view: string) => void;
  isBackendConnected: boolean;
  onRunAnalysis: () => void;
  onLoadDemo: () => void;
  onAnalyzeProject?: () => void;
  isAnalyzing: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentProject,
  analysisResult,
  activeView,
  setActiveView,
  isBackendConnected,
  onRunAnalysis,
  onLoadDemo,
  onAnalyzeProject,
  isAnalyzing
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const isMismatch = analysisResult?.status === 'architecture_mismatch' || 
    (analysisResult?.architectureCheck && !analysisResult.architectureCheck.compatible);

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

  const mobileNavItems = [
    { id: 'landing', label: 'Overview', icon: Home },
    { id: 'results', label: 'Results', icon: LayoutDashboard },
    { id: 'hwmap', label: 'Hardware Map', icon: Network },
    { id: 'pinmapping', label: 'Pin Mapping', icon: Layers },
    { id: 'editor', label: 'Firmware Editor', icon: Code2 },
    { id: 'pinmap', label: 'MCU Pinout', icon: Cpu },
    { id: 'upload', label: 'Project Files', icon: FolderKey },
  ];

  return (
    <header className="h-23 bg-bg-surface/80 backdrop-blur-md sticky top-0 z-50 border-b border-white/[0.04] flex items-center justify-between px-4 sm:px-8 select-none shadow-xl shadow-black/40 transition-all">
      {/* LEFT: Mobile Menu Button + Logo / Wordmark */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-gray-400 hover:text-white md:hidden rounded border border-border bg-bg-elevated"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <button 
          onClick={() => {
            setActiveView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          className="flex items-center space-x-2.5 text-white hover:opacity-90 transition text-left group"
          title="FirmWhere"
        >
          <img 
            src="/logo.png" 
            alt="FirmWhere" 
            className="h-30 w-auto object-contain transition-transform group-hover:scale-105" 
          />
        </button>

        {!isLanding && currentProject && (
          <div className="hidden lg:flex items-center space-x-2 text-xs font-sans text-gray-400 pl-4 border-l border-border">
            <span>Board:</span>
            <div className={`flex items-center space-x-1.5 px-2.5 py-1 bg-bg-elevated border rounded ${
              isMismatch ? 'border-amber-500/40 text-amber-300 font-bold' : 'border-border text-gray-200'
            }`}>
              <Cpu className={`w-3.5 h-3.5 ${isMismatch ? 'text-amber-400' : 'text-tech-blue'}`} />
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
          isMismatch ? (
            <div className="hidden md:flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Board mismatch</span>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-1.5 text-xs text-gray-400 px-2.5 py-1 bg-bg-elevated border border-border rounded">
              <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-status-success' : 'bg-status-warning'}`} />
              <span>{isBackendConnected ? 'Analysis ready' : 'Sample preview'}</span>
            </div>
          )
        )}

        <button
          onClick={onLoadDemo}
          className="hidden sm:flex px-3.5 py-2 text-xs font-medium text-gray-200 hover:text-white bg-bg-elevated hover:bg-border border border-border rounded-lg items-center space-x-1.5 transition"
        >
          <Layers className="w-3.5 h-3.5 text-tech-blue" />
          <span>Try Sample Project</span>
        </button>

        {isLanding ? (
          <button
            onClick={onAnalyzeProject || (() => setActiveView('upload'))}
            className="px-4 py-2 text-xs font-semibold text-white bg-tech-blue hover:bg-blue-600 rounded-lg flex items-center space-x-1.5 transition shadow-md shadow-tech-blue/20"
          >
            <span>Check a Project</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : isMismatch ? (
          <button
            disabled={true}
            className="px-4 py-2 text-xs font-semibold text-amber-400/80 bg-amber-950/30 border border-amber-500/30 rounded-lg flex items-center space-x-1.5 opacity-70 cursor-not-allowed"
            title="Resolve board mismatch to run validation"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Resolve board mismatch</span>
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

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bg-bg-surface border-b border-border p-4 md:hidden z-50 shadow-2xl space-y-3 font-sans text-xs">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Navigation
          </div>

          <div className="grid grid-cols-2 gap-2">
            {mobileNavItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded border text-left flex items-center space-x-2 transition ${
                    isActive
                      ? 'bg-tech-blue/20 text-white font-bold border-tech-blue/40'
                      : 'bg-bg-elevated text-gray-300 border-border hover:bg-border'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-tech-blue' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-border flex justify-between items-center text-[11px] text-gray-400">
            <span>Project: {currentProject?.mcuTarget}</span>
            <button
              onClick={() => {
                onLoadDemo();
                setMobileMenuOpen(false);
              }}
              className="text-tech-blue font-semibold"
            >
              Load Sample Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
