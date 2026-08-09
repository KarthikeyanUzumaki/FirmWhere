import React, { useState } from 'react';
import { UploadCloud, FileText, Code2, ArrowRight, RefreshCw, Layers } from 'lucide-react';
import { Project } from '../../types';
import { ApiService } from '../../services/api';

interface CreateProjectWizardProps {
  onProjectCreated: (project: Project) => void;
  onLoadDemo: () => void;
}

export const CreateProjectWizard: React.FC<CreateProjectWizardProps> = ({
  onProjectCreated,
  onLoadDemo
}) => {
  const [name, setName] = useState<string>('STM32 Bringup Project');
  const [hwFile, setHwFile] = useState<File | null>(null);
  const [fwFile, setFwFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const proj = await ApiService.createProject(name, '', 'STM32F446RE');
      let updatedProj = proj;

      if (hwFile) {
        updatedProj = await ApiService.uploadHardwareMap(proj.id, hwFile);
      }

      if (fwFile) {
        updatedProj = await ApiService.uploadFirmwareFile(proj.id, fwFile);
      }

      await ApiService.validateProject(proj.id);
      const finalProj = await ApiService.getProject(proj.id);

      onProjectCreated(finalProj);
    } catch (err) {
      console.error("Failed to create project & validate:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-6">
      {/* Sample Demo Banner */}
      <div className="p-4 bg-tech-blue/10 border border-tech-blue/30 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-semibold text-white text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-tech-blue" />
            Try a Sample Project
          </div>
          <p className="text-gray-300 text-xs mt-0.5">
            Check our pre-loaded STM32 project featuring PA5/PB6/PB7 configuration mismatches and DMA collisions.
          </p>
        </div>

        <button
          onClick={onLoadDemo}
          className="px-4 py-2 bg-tech-blue hover:bg-blue-600 text-white font-medium text-xs rounded shrink-0 flex items-center space-x-1.5 transition"
        >
          <span>Try Sample Project</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main 3-Step Setup Form */}
      <form onSubmit={handleSubmit} className="p-6 bg-bg-surface border border-border rounded-lg space-y-6">
        <div className="border-b border-border pb-3">
          <h2 className="text-xl font-bold text-white">Check Your Project</h2>
          <p className="text-xs text-gray-400 mt-1">Upload your hardware map and firmware to run consistency checks.</p>
        </div>

        {/* Project Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-300">Project Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2.5 bg-bg-elevated border border-border rounded text-sm text-white focus:outline-none focus:border-tech-blue"
          />
        </div>

        {/* 3-Step Process */}
        <div className="space-y-4">
          {/* Step 1 */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-tech-blue/20 text-tech-blue text-xs flex items-center justify-center font-bold">1</span>
                Upload your hardware
              </span>
              <span className="text-[11px] text-gray-400">CSV / JSON</span>
            </div>
            <p className="text-xs text-gray-400">
              Upload the file that describes how your components are connected.
            </p>

            <input
              type="file"
              accept=".csv,.json"
              id="hw-upload"
              className="hidden"
              onChange={(e) => setHwFile(e.target.files?.[0] || null)}
            />
            <label
              htmlFor="hw-upload"
              className="cursor-pointer p-3 bg-bg-surface border border-border rounded flex items-center space-x-2 text-xs hover:border-gray-500 transition"
            >
              <FileText className="w-4 h-4 text-tech-blue shrink-0" />
              <span className="text-gray-200 font-medium truncate">
                {hwFile ? hwFile.name : 'Select hardware file (e.g. hardware.csv)'}
              </span>
            </label>
          </div>

          {/* Step 2 */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-tech-blue/20 text-tech-blue text-xs flex items-center justify-center font-bold">2</span>
                Upload your firmware
              </span>
              <span className="text-[11px] text-gray-400">C / C++</span>
            </div>
            <p className="text-xs text-gray-400">
              Upload your C/C++ firmware files. FirmWhere will read the configuration automatically.
            </p>

            <input
              type="file"
              accept=".c,.cpp,.h"
              id="fw-upload"
              className="hidden"
              onChange={(e) => setFwFile(e.target.files?.[0] || null)}
            />
            <label
              htmlFor="fw-upload"
              className="cursor-pointer p-3 bg-bg-surface border border-border rounded flex items-center space-x-2 text-xs hover:border-gray-500 transition"
            >
              <Code2 className="w-4 h-4 text-tech-blue shrink-0" />
              <span className="text-gray-200 font-medium truncate">
                {fwFile ? fwFile.name : 'Select firmware file (e.g. gpio.c)'}
              </span>
            </label>
          </div>
        </div>

        {/* Step 3 Action */}
        <div className="pt-3 border-t border-border flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-sm rounded flex items-center space-x-2 transition shadow-sm disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Checking Project...</span>
              </>
            ) : (
              <>
                <span>Check My Project</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
