import React from 'react';
import { LayoutDashboard, Grid, Cpu, UploadCloud, FileCode2, Info, ChevronRight } from 'lucide-react';
import { Project } from '../../types';

interface AppSidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  currentProject: Project | null;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeView,
  setActiveView,
  currentProject
}) => {
  const navItems = [
    { id: 'landing', label: 'Platform Overview', icon: Info, badge: null },
    { id: 'results', label: 'Analysis Workspace', icon: LayoutDashboard, badge: currentProject?.lastAnalysisResult?.findings.length },
    { id: 'pinmap', label: 'STM32 Pin Inspector', icon: Cpu, badge: '64 Pin' },
    { id: 'config', label: 'Resource Mappings', icon: Grid, badge: currentProject?.hardwareResources.length },
    { id: 'upload', label: 'Project & Files', icon: UploadCloud, badge: null },
  ];

  return (
    <aside className="w-60 bg-bg-surface border-r border-border flex flex-col justify-between shrink-0 select-none hidden md:flex">
      <div className="p-3 space-y-4">
        {/* Active Project Card */}
        {currentProject ? (
          <div className="p-3 bg-bg-elevated border border-border rounded text-xs space-y-1">
            <div className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Current Project</div>
            <div className="font-semibold text-white font-mono truncate">{currentProject.name}</div>
            <div className="text-gray-400 font-mono text-[11px] flex items-center justify-between">
              <span>{currentProject.mcuTarget}</span>
              <span className="text-tech-cyan text-[10px]">{currentProject.boardRevision}</span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-bg-elevated/50 border border-border/50 rounded text-xs text-gray-400 font-mono text-center">
            No Active Project
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-mono rounded transition ${
                  isActive
                    ? 'bg-tech-blue/15 text-white font-medium border border-tech-blue/40'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-bg-elevated border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-tech-cyan' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                    isActive ? 'bg-tech-blue/30 text-tech-cyan' : 'bg-bg-elevated text-gray-400 border border-border'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-border text-[11px] font-mono text-gray-500 space-y-1">
        <div className="flex justify-between items-center text-gray-400">
          <span>Engine Status</span>
          <span className="text-status-success font-semibold">100% Deterministic</span>
        </div>
        <div className="text-[10px] text-gray-500">
          Rule-Based Consistency Checker
        </div>
      </div>
    </aside>
  );
};
