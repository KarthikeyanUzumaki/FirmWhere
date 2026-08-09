import React, { useState } from 'react';
import { UploadCloud, Cpu, Layers, FileText, Code2, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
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
  const [description, setDescription] = useState<string>('Board bring-up validation pass for main controller PCB.');
  const [mcuTarget, setMcuTarget] = useState<string>('STM32F446RE');

  const [hwFile, setHwFile] = useState<File | null>(null);
  const [fwFile, setFwFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Create project
      const proj = await ApiService.createProject(name, description, mcuTarget);
      let updatedProj = proj;

      // 2. Upload Hardware file if provided
      if (hwFile) {
        updatedProj = await ApiService.uploadHardwareMap(proj.id, hwFile);
      }

      // 3. Upload Firmware file if provided
      if (fwFile) {
        updatedProj = await ApiService.uploadFirmwareFile(proj.id, fwFile);
      }

      // 4. Run validation engine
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
    <div className="max-w-4xl mx-auto py-4 space-y-6 font-mono text-xs">
      {/* 1-Click Demo Shortcut Banner */}
      <div className="p-4 bg-tech-blue/15 border border-tech-blue/40 rounded flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-bold text-white text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-tech-cyan" />
            Quick Demo Shortcut
          </div>
          <p className="text-gray-300 text-xs mt-0.5">
            Load the official pre-configured STM32F446RE bring-up project featuring pin double-booking, mode mismatches, and DMA collisions.
          </p>
        </div>

        <button
          onClick={onLoadDemo}
          className="px-4 py-2 bg-tech-blue hover:bg-blue-600 text-white font-bold rounded border border-blue-500 shrink-0 flex items-center space-x-1.5 shadow transition"
        >
          <span>Load Sample Demo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Wizard Form */}
      <form onSubmit={handleSubmit} className="p-6 bg-bg-surface border border-border rounded space-y-6">
        <h2 className="text-base font-bold text-white border-b border-border pb-3 flex items-center justify-between">
          <span>Create & Configure Embedded Validation Project</span>
          <span className="text-gray-400 text-xs font-normal">Step 1 of 2</span>
        </h2>

        {/* Project Name & Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-gray-300 font-semibold">Project Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 bg-bg-elevated border border-border rounded text-white focus:outline-none focus:border-tech-blue font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-gray-300 font-semibold">Target MCU Architecture</label>
            <div className="p-2.5 bg-bg-elevated border border-tech-blue/50 rounded text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-tech-cyan" />
                <span className="font-bold">STM32F446RE</span>
              </div>
              <span className="text-[10px] text-gray-400">LQFP64 (ARM Cortex-M4)</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-gray-300 font-semibold">Description / Notes</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 bg-bg-elevated border border-border rounded text-gray-300 focus:outline-none focus:border-tech-blue"
          />
        </div>

        {/* Upload Dropzones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Hardware Map Upload */}
          <div className="p-4 bg-bg-elevated border border-dashed border-border hover:border-tech-blue/60 rounded space-y-3 transition">
            <div className="flex items-center justify-between text-gray-200 font-bold">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-tech-accent" />
                Hardware Map (CSV / JSON)
              </span>
              <span className="text-[10px] text-gray-400">Required</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              Expected columns: <code className="text-tech-cyan">component, interface, signal, pin</code>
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
              className="cursor-pointer p-4 bg-bg-surface border border-border rounded flex flex-col items-center justify-center text-center space-y-1.5 hover:bg-border/40 transition"
            >
              <UploadCloud className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300 font-semibold">
                {hwFile ? hwFile.name : 'Select CSV/JSON Hardware File'}
              </span>
              <span className="text-gray-500 text-[10px]">e.g. hardware.csv</span>
            </label>
          </div>

          {/* Firmware C Code Upload */}
          <div className="p-4 bg-bg-elevated border border-dashed border-border hover:border-tech-blue/60 rounded space-y-3 transition">
            <div className="flex items-center justify-between text-gray-200 font-bold">
              <span className="flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-tech-cyan" />
                Firmware Source Files (C/C++)
              </span>
              <span className="text-[10px] text-gray-400">Required</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              STM32 HAL C code containing <code className="text-tech-cyan">HAL_GPIO_Init()</code> & <code className="text-tech-cyan">MX_*_Init()</code>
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
              className="cursor-pointer p-4 bg-bg-surface border border-border rounded flex flex-col items-center justify-center text-center space-y-1.5 hover:bg-border/40 transition"
            >
              <UploadCloud className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300 font-semibold">
                {fwFile ? fwFile.name : 'Select STM32 HAL C Source File'}
              </span>
              <span className="text-gray-500 text-[10px]">e.g. gpio.c or main.c</span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-border flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-tech-blue hover:bg-blue-600 text-white font-bold rounded border border-blue-500 flex items-center space-x-2 shadow transition disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running Validation Engine...</span>
              </>
            ) : (
              <>
                <span>Create Project & Run Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
