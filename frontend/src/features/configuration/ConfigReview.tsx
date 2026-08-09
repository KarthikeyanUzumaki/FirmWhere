import React from 'react';
import { Grid } from 'lucide-react';
import { Project } from '../../types';

interface ConfigReviewProps {
  project: Project | null;
}

export const ConfigReview: React.FC<ConfigReviewProps> = ({ project }) => {
  if (!project) {
    return (
      <div className="p-8 text-center font-sans text-gray-500 text-xs">
        No active project loaded. Load a demo or create a project first.
      </div>
    );
  }

  const hwList = project.hardwareResources || [];
  const fwList = project.firmwareResources || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-4 font-sans text-xs">
      <div className="p-4 bg-bg-surface border border-border rounded-lg flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-tech-blue" />
            Resource Mapping Matrix
          </h2>
          <p className="text-gray-400 text-xs mt-0.5">
            Hardware assignments alongside HAL firmware configuration.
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

      <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-3 bg-bg-elevated border-b border-border font-semibold text-gray-300 flex justify-between">
          <span>Target Resource Mappings ({project.mcuTarget})</span>
          <span className="text-[10px] text-gray-500 font-mono">Files: {project.hardwareMapFileName || 'hardware_map_conflict.csv'}, {project.firmwareFiles.join(', ')}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-card border-b border-border text-[11px] text-gray-400 uppercase">
                <th className="p-3">Pin</th>
                <th className="p-3">Component</th>
                <th className="p-3">Hardware Signal</th>
                <th className="p-3">Extracted Firmware Init</th>
                <th className="p-3">HAL Source Line</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-gray-200">
              {hwList.map((hw, idx) => {
                const fwMatch = fwList.find(f => f.pin.toUpperCase() === hw.pin.toUpperCase());
                return (
                  <tr key={idx} className="hover:bg-bg-elevated/50 transition">
                    <td className="p-3 font-mono font-bold text-tech-blue">{hw.pin}</td>
                    <td className="p-3 font-semibold text-white">{hw.component}</td>
                    <td className="p-3 text-gray-300">{hw.userLabel}</td>
                    <td className="p-3">
                      {fwMatch ? (
                        <span className="px-2 py-0.5 rounded bg-bg-elevated text-gray-200 text-[11px]">
                          {fwMatch.userLabel}
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">No HAL init found</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 font-mono text-[11px]">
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
