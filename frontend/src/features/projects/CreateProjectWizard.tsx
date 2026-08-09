import React, { useState } from 'react';
import { UploadCloud, FileText, Code2, ArrowRight, RefreshCw, Layers, Cpu } from 'lucide-react';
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
  const [mcuTarget] = useState<string>('STM32F446RE');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const proj = await ApiService.createProject(name, '', mcuTarget);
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
    <div className="max-w-4xl mx-auto py-2 space-y-4 font-sans text-xs">
      
      {/* Sample Demo Bar */}
      <div className="p-3.5 bg-tech-blue/10 border border-tech-blue/30 rounded-lg flex items-center justify-between gap-3 hover-glow-card transition-all hover:border-tech-blue/60">
        <div className="flex items-center space-x-2.5">
          <Layers className="w-4 h-4 text-tech-blue shrink-0" />
          <span className="text-gray-200 text-xs font-medium">
            Want to test immediately? Load our pre-seeded <strong className="text-white">STM32F446RE demo project</strong> with PA5/PB6/PB7 mismatches & DMA collisions.
          </span>
        </div>

        <button
          onClick={onLoadDemo}
          className="px-3.5 py-1.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-xs rounded shrink-0 flex items-center space-x-1.5 hover-btn-primary transition"
        >
          <span>Try Sample Project</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Streamlined Setup Form */}
      <form onSubmit={handleSubmit} className="p-5 bg-bg-surface border border-border rounded-lg space-y-4 hover-glow-card">
        
        {/* Form Title & Target Board */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Check Your Project</h2>
            <p className="text-xs text-gray-400">Let's check your hardware map and firmware configuration.</p>
          </div>

          <div className="flex items-center space-x-2 bg-bg-elevated border border-border px-3 py-1.5 rounded hover:border-tech-blue/40 transition">
            <Cpu className="w-4 h-4 text-tech-blue" />
            <span className="text-gray-400 text-xs">Target MCU:</span>
            <span className="font-mono font-bold text-white text-xs">{mcuTarget}</span>
          </div>
        </div>

        {/* Project Name */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-gray-300">Project Identifier</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 bg-bg-elevated border border-border rounded text-xs text-white focus:outline-none focus:border-tech-blue transition"
          />
        </div>

        {/* 2-Column Hardware & Firmware Upload Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* 01 Hardware Map */}
          <div className="p-4 bg-bg-elevated border border-border rounded-lg space-y-2 hover-glow-card transition-all hover:border-tech-blue/50">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                <span className="w-5 h-5 rounded bg-tech-blue/20 text-tech-blue font-bold text-xs flex items-center justify-center">01</span>
                Upload Hardware Map
              </span>
              <span className="text-[10px] text-gray-400 font-mono">CSV / JSON</span>
            </div>
            <p className="text-[11px] text-gray-400">
              CSV file containing components, signals, and MCU pin mappings.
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
              className="cursor-pointer p-2.5 bg-bg-surface border border-border rounded flex items-center space-x-2 text-xs hover:border-tech-blue hover:bg-bg-card hover:scale-[1.01] transition-all"
            >
              <FileText className="w-4 h-4 text-tech-blue shrink-0" />
              <span className="text-gray-200 font-medium truncate">
                {hwFile ? hwFile.name : 'Choose hardware.csv'}
              </span>
            </label>
          </div>

          {/* 02 Firmware C Source */}
          <div className="p-4 bg-bg-elevated border border-border rounded-lg space-y-2 hover-glow-card transition-all hover:border-tech-blue/50">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs text-white flex items-center gap-1.5">
                <span className="w-5 h-5 rounded bg-tech-blue/20 text-tech-blue font-bold text-xs flex items-center justify-center">02</span>
                Upload Firmware
              </span>
              <span className="text-[10px] text-gray-400 font-mono">C / C++ HAL</span>
            </div>
            <p className="text-[11px] text-gray-400">
              STM32 HAL C source file containing GPIO/DMA initializations.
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
              className="cursor-pointer p-2.5 bg-bg-surface border border-border rounded flex items-center space-x-2 text-xs hover:border-tech-blue hover:bg-bg-card hover:scale-[1.01] transition-all"
            >
              <Code2 className="w-4 h-4 text-tech-blue shrink-0" />
              <span className="text-gray-200 font-medium truncate">
                {fwFile ? fwFile.name : 'Choose firmware_conflict.c'}
              </span>
            </label>
          </div>

        </div>

        {/* Primary Action Button */}
        <div className="pt-2 border-t border-border flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-xs rounded-lg flex items-center space-x-2 hover-btn-primary transition shadow-md shadow-tech-blue/20 disabled:opacity-50"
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
