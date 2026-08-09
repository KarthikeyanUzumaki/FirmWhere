import React from 'react';
import { Home, LayoutDashboard, Cpu, FolderKey, Code2, Layers, Network } from 'lucide-react';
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
  const problemCount = currentProject?.lastAnalysisResult?.summary.criticalCount || 0;

  const navItems = [
    { id: 'landing', label: 'Overview', icon: Home, badge: null },
    { id: 'results', label: 'Results', icon: LayoutDashboard, badge: problemCount > 0 ? `${problemCount} problems` : null },
    { id: 'hwmap', label: 'Hardware Map', icon: Network, badge: null },
    { id: 'pinmapping', label: 'Pin Mapping', icon: Layers, badge: null },
    { id: 'editor', label: 'Firmware Editor', icon: Code2, badge: null },
    { id: 'pinmap', label: 'MCU Pinout', icon: Cpu, badge: null },
    { id: 'upload', label: 'Project Files', icon: FolderKey, badge: null },
  ];

  return (
    <aside className="w-56 bg-bg-surface border-r border-border flex flex-col justify-between shrink-0 select-none hidden md:flex h-full overflow-y-auto">
      <div className="p-3 space-y-4">
        {/* Project Pill */}
        {currentProject && (
          <div className="p-3 bg-bg-elevated border border-border rounded text-xs space-y-1">
            <div className="text-[11px] text-gray-400 font-medium">Active Project</div>
            <div className="font-semibold text-white truncate">{currentProject.name}</div>
            <div className="text-gray-400 font-mono text-[11px]">
              {currentProject.mcuTarget}
            </div>
          </div>
        )}

        {/* Minimal Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded transition ${
                  isActive
                    ? 'bg-tech-blue/15 text-white font-semibold border border-tech-blue/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-bg-elevated border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-tech-blue' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-status-critical/20 text-status-critical font-medium">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-border text-[11px] text-gray-500">
        Deterministic Hardware-Firmware Checker
      </div>
    </aside>
  );
};
