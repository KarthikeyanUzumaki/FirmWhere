import React from 'react';
import { Grid, FileText, Code2, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Project } from '../../types';

interface ConfigReviewProps {
  project: Project | null;
}

export const ConfigReview: React.FC<ConfigReviewProps> = ({ project }) => {
  if (!project) {
    return (
      <div className="p-8 text-center font-mono text-gray-500 text-xs">
        No active project loaded. Load a demo or create a project first.
      </div>
    );
  }

  const hwList = project.hardwareResources || [];
  const fwList = project.firmwareResources || [];

  return (
    <div className="space-y-6 font-mono text-xs max-w-6xl mx-auto py-2">
      {/* Header */}
      <div className="p-4 bg-bg-surface border border-border rounded flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-tech-cyan" />
            Extracted Resource Mapping Matrix
          </h2>
          <p className="text-gray-400 text-xs mt-0.5">
            Normalized representation of physical hardware signals alongside HAL firmware configuration.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <span className="px-2.5 py-1 bg-bg-elevated border border-border rounded text-gray-300">
            Hardware Map: <strong className="text-white">{hwList.length} Signals</strong>
          </span>
          <span className="px-2.5 py-1 bg-bg-elevated border border-border rounded text-gray-300">
            HAL Firmware: <strong className="text-white">{fwList.length} Inits</strong>
          </span>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-bg-surface border border-border rounded overflow-hidden">
        <div className="p-3 bg-bg-elevated border-b border-border font-semibold text-gray-300 flex justify-between">
          <span>Target Resource Mappings ({project.mcuTarget})</span>
          <span className="text-[10px] text-gray-500">Source files: {project.hardwareMapFileName || 'hardware.csv'}, {project.firmwareFiles.join(', ')}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-card border-b border-border text-[11px] text-gray-400 uppercase">
                <th className="p-3">Pin</th>
                <th className="p-3">Component</th>
                <th className="p-3">HW Interface</th>
                <th className="p-3">HW Signal</th>
                <th className="p-3">Extracted FW Function</th>
                <th className="p-3">HAL Source Line</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-gray-200">
              {hwList.map((hw, idx) => {
                const fwMatch = fwList.find(f => f.resource.toUpperCase() === hw.pin.toUpperCase());
                return (
                  <tr key={idx} className="hover:bg-bg-elevated/50 transition">
                    <td className="p-3 font-bold text-tech-cyan">{hw.pin}</td>
                    <td className="p-3 font-semibold text-white">{hw.component}</td>
                    <td className="p-3 text-gray-300">{hw.interface}</td>
                    <td className="p-3 text-gray-400">{hw.signal}</td>
                    <td className="p-3 font-mono">
                      {fwMatch ? (
                        <span className={`px-2 py-0.5 rounded text-[11px] ${
                          fwMatch.function.includes("AF") ? "bg-tech-blue/20 text-tech-cyan" : "bg-bg-elevated text-gray-200"
                        }`}>
                          {fwMatch.function}
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">No HAL init found</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-[11px]">
                      {fwMatch ? `${fwMatch.source_file}:${fwMatch.line_number}` : 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
