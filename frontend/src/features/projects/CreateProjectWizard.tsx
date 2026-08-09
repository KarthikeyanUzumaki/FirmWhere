import React, { useState } from 'react';
import { UploadCloud, FileText, Code2, ArrowRight, RefreshCw, Layers, Cpu, FileUp } from 'lucide-react';
import { Project, AnalysisResult } from '../../types';
import { ApiService, generateClientAnalysisResult } from '../../services/api';
import { BrandLoadingModal } from '../../components/ui/BrandLoadingModal';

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
  const [mcuTarget, setMcuTarget] = useState<string>('STM32F446RE');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const mcuTargets = [
    { id: 'STM32F446RE', name: 'STM32F446RE', family: 'STM32', core: 'Cortex-M4 @ 180 MHz', pkg: 'LQFP64' },
    { id: 'ESP32-WROOM-32', name: 'ESP32-WROOM-32', family: 'ESP32', core: 'Dual-core Xtensa LX6 @ 240 MHz', pkg: 'Module' },
    { id: 'STM32F407VG', name: 'STM32F407VG', family: 'STM32', core: 'Cortex-M4 @ 168 MHz', pkg: 'LQFP100' },
    { id: 'STM32G431RB', name: 'STM32G431RB', family: 'STM32', core: 'Cortex-M4 @ 170 MHz', pkg: 'LQFP64' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Create project on backend
      let proj = await ApiService.createProject(name, '', mcuTarget);
      let hwResources = proj.hardwareResources || [];
      let rawFwFiles: Record<string, string> = proj.rawFirmwareFiles || {};

      // 2. Read local text for instant fallback parsing
      if (hwFile) {
        try {
          const csvText = await hwFile.text();
          const lines = csvText.split('\n').filter(l => l.trim());
          const parsedHw = lines.slice(1).map((line, idx) => {
            const [comp, iface, sig, pin] = line.split(',').map(s => s?.trim() || '');
            return {
              component: comp || 'COMP',
              interface: iface || 'GPIO',
              signal: sig || 'SIG',
              pin: pin || 'PIN',
              userLabel: `${comp} ${sig}`,
              line_number: idx + 2,
              source_file: hwFile.name
            };
          }).filter(h => h.pin);
          if (parsedHw.length > 0) hwResources = parsedHw;
        } catch (e) {
          console.warn("Could not read hwFile text:", e);
        }

        // Upload hardware map CSV to backend
        try {
          proj = await ApiService.uploadHardwareMap(proj.id, hwFile);
          if (proj.hardwareResources && proj.hardwareResources.length > 0) {
            hwResources = proj.hardwareResources;
          }
        } catch (err) {
          console.warn("Backend uploadHardwareMap warning:", err);
        }
      }

      if (fwFile) {
        try {
          const fwText = await fwFile.text();
          rawFwFiles = { [fwFile.name]: fwText };
        } catch (e) {
          console.warn("Could not read fwFile text:", e);
        }

        // Upload firmware file to backend
        try {
          proj = await ApiService.uploadFirmwareFile(proj.id, fwFile);
          if (proj.rawFirmwareFiles && Object.keys(proj.rawFirmwareFiles).length > 0) {
            rawFwFiles = proj.rawFirmwareFiles;
          }
        } catch (err) {
          console.warn("Backend uploadFirmwareFile warning:", err);
        }
      }

      const tempProj: Project = {
        ...proj,
        name,
        mcuTarget,
        hardwareResources: hwResources,
        rawFirmwareFiles: rawFwFiles
      };

      // 3. Trigger backend validation engine on uploaded project
      let analysisRes: AnalysisResult;
      try {
        analysisRes = await ApiService.validateProject(proj.id, tempProj);
      } catch {
        analysisRes = generateClientAnalysisResult(tempProj);
      }

      const finalProj: Project = {
        ...tempProj,
        lastAnalysisResult: analysisRes
      };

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

        {/* Target MCU Selection Grid */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-300">Target MCU Architecture</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {mcuTargets.map((m) => {
              const isSel = mcuTarget === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setMcuTarget(m.id);
                    if (m.id === 'ESP32-WROOM-32') {
                      setName('ESP32 Sensor Project');
                    } else if (name === 'ESP32 Sensor Project') {
                      setName('STM32 Bringup Project');
                    }
                  }}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                    isSel
                      ? 'bg-tech-blue/15 border-tech-blue text-white shadow-md'
                      : 'bg-bg-elevated border-border text-gray-400 hover:border-gray-500 hover:text-gray-200'
                  }`}
                >
                  <div className="font-bold text-xs text-white font-mono">{m.name}</div>
                  <div className="text-[10px] text-gray-400 truncate mt-0.5">{m.core}</div>
                  <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded mt-1 font-semibold ${
                    m.family === 'ESP32' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-tech-blue/20 text-tech-blue'
                  }`}>
                    {m.family}
                  </span>
                </div>
              );
            })}
          </div>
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
              className="cursor-pointer p-3 bg-bg-surface border border-border/80 rounded flex items-center justify-between space-x-2 text-xs hover:border-tech-blue hover:bg-bg-card hover:scale-[1.01] transition-all group"
            >
              <div className="flex items-center space-x-2 truncate">
                <FileText className="w-4 h-4 text-tech-blue shrink-0 group-hover:scale-110 transition-transform" />
                <span className="text-gray-200 font-medium truncate">
                  {hwFile ? hwFile.name : 'Choose hardware.csv'}
                </span>
              </div>
              <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-tech-blue/15 text-tech-blue border border-tech-blue/30 rounded text-[11px] font-semibold shrink-0 group-hover:bg-tech-blue group-hover:text-white transition-all shadow-sm">
                <FileUp className="w-3.5 h-3.5" />
                <span>Import CSV</span>
              </div>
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
              className="cursor-pointer p-3 bg-bg-surface border border-border/80 rounded flex items-center justify-between space-x-2 text-xs hover:border-tech-blue hover:bg-bg-card hover:scale-[1.01] transition-all group"
            >
              <div className="flex items-center space-x-2 truncate">
                <Code2 className="w-4 h-4 text-tech-blue shrink-0 group-hover:scale-110 transition-transform" />
                <span className="text-gray-200 font-medium truncate">
                  {fwFile ? fwFile.name : 'Choose firmware_conflict.c'}
                </span>
              </div>
              <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-tech-blue/15 text-tech-blue border border-tech-blue/30 rounded text-[11px] font-semibold shrink-0 group-hover:bg-tech-blue group-hover:text-white transition-all shadow-sm">
                <FileUp className="w-3.5 h-3.5" />
                <span>Import .C</span>
              </div>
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

      {isSubmitting && (
        <BrandLoadingModal message="Checking Hardware Map ↔ Firmware Assignments..." />
      )}
    </div>
  );
};
