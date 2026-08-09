import React from 'react';
import { ShieldCheck, Cpu, ArrowRight, Layers, FileCode2, Zap, CheckCircle2, AlertTriangle, GitCompare } from 'lucide-react';

interface LandingPageProps {
  onAnalyzeProject: () => void;
  onLoadDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onAnalyzeProject,
  onLoadDemo
}) => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto py-4">
      {/* Hero Section */}
      <section className="p-8 bg-bg-surface border border-border rounded-lg space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-tech-blue/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-tech-blue/15 border border-tech-blue/30 rounded text-tech-cyan text-xs font-mono">
          <ShieldCheck className="w-4 h-4" />
          <span>Engineering Validation Layer for Embedded Engineers</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-mono tracking-tight leading-tight">
            Catch hardware–firmware conflicts before they become hardware bugs.
          </h1>
          <p className="text-sm sm:text-base text-gray-300 font-mono max-w-3xl leading-relaxed">
            Validate MCU pin assignments, peripherals, DMA streams, and HAL firmware configuration prior to board bring-up. Eliminates hidden pin double-booking, mode mismatches, and bus conflicts deterministically.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-4 pt-2 font-mono">
          <button
            onClick={onAnalyzeProject}
            className="px-5 py-2.5 bg-tech-blue hover:bg-blue-600 text-white font-bold text-xs rounded border border-blue-500 flex items-center space-x-2 shadow-lg shadow-blue-900/30 transition"
          >
            <span>Analyze a Project</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onLoadDemo}
            className="px-5 py-2.5 bg-bg-elevated hover:bg-border text-white font-bold text-xs rounded border border-border flex items-center space-x-2 transition"
          >
            <Layers className="w-4 h-4 text-tech-cyan" />
            <span>Load Sample STM32 Demo</span>
          </button>
        </div>

        {/* Technical Target Specs Pill */}
        <div className="pt-4 border-t border-border/60 flex flex-wrap items-center gap-6 text-xs font-mono text-gray-400">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-tech-accent" />
            <span>Initial Target: <strong className="text-white">STM32F446RE (LQFP64)</strong></span>
          </div>
          <div>Rule Engine: <strong className="text-status-success">100% Deterministic</strong></div>
          <div>Bus Awareness: <strong className="text-tech-cyan">I2C / SPI / CAN / DMA</strong></div>
        </div>
      </section>

      {/* Technical Architecture Flow Graphic */}
      <section className="p-6 bg-bg-surface border border-border rounded-lg space-y-4">
        <h2 className="text-sm font-bold text-gray-200 font-mono uppercase tracking-wider flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-tech-cyan" />
          Validation Flow Architecture
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs text-center">
          {/* Step 1 */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
            <div className="text-tech-cyan font-bold uppercase text-[10px]">1. Hardware Map Input</div>
            <div className="p-3 bg-black/50 border border-border/60 rounded text-[11px] text-gray-300 text-left">
              CSV / JSON Pins:<br />
              <span className="text-tech-cyan">MPU6050, I2C1, SDA, PB7</span><br />
              <span className="text-status-critical">STATUS_LED, GPIO, OUTPUT, PA5</span>
            </div>
            <p className="text-[11px] text-gray-400">Parsed into normalized Hardware Resource Model</p>
          </div>

          {/* Step 2 Engine */}
          <div className="p-4 bg-bg-elevated border border-tech-blue/40 rounded space-y-2 relative">
            <div className="text-tech-blue font-bold uppercase text-[10px] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 2. FirmWhere Engine
            </div>
            <div className="p-3 bg-tech-blue/10 border border-tech-blue/30 rounded text-[11px] text-white text-left space-y-1">
              <div>• STM32F446RE Pinout Model</div>
              <div>• Bus Sharing Evaluator (I2C/SPI)</div>
              <div>• DMA Stream Collision Checker</div>
            </div>
            <p className="text-[11px] text-status-success font-semibold">100% Deterministic Rule Engine</p>
          </div>

          {/* Step 3 */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
            <div className="text-tech-cyan font-bold uppercase text-[10px]">3. STM32 HAL Firmware</div>
            <div className="p-3 bg-black/50 border border-border/60 rounded text-[11px] text-gray-300 text-left">
              C Source Code (gpio.c):<br />
              <span className="text-status-critical">PA5 → GPIO_AF5_SPI1 (line 16)</span><br />
              <span className="text-status-warning font-bold">DMA1_Stream5 → hdma_spi1_rx</span>
            </div>
            <p className="text-[11px] text-gray-400">Extracted from C HAL initialization code</p>
          </div>
        </div>
      </section>

      {/* Core Engineering Features */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        <div className="p-5 bg-bg-surface border border-border rounded space-y-2">
          <div className="flex items-center space-x-2 text-status-critical font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Pin & Mode Conflict Engine</span>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Identifies hardware pins configured as GPIO Output in schematics while HAL firmware initializes alternate functions or opposite modes (e.g. PA5 double-booked for LED & SPI clock).
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded space-y-2">
          <div className="flex items-center space-x-2 text-status-success font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Bus-Aware Resource Sharing</span>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Distinguishes illegal exclusive pin conflicts from legal shared open-drain bus lines (e.g. MPU6050 and OLED display sharing I2C1_SDA on PB7).
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded space-y-2">
          <div className="flex items-center space-x-2 text-tech-cyan font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>DMA Stream Collision Checks</span>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Detects concurrent DMA stream allocations across multiple peripherals on the STM32 DMA controller prior to runtime memory corruption.
          </p>
        </div>

        <div className="p-5 bg-bg-surface border border-border rounded space-y-2">
          <div className="flex items-center space-x-2 text-tech-accent font-bold text-sm">
            <FileCode2 className="w-4 h-4" />
            <span>Source Line Evidence Tracing</span>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Every finding displays exact file names and line numbers (<code className="text-white">hardware.csv:6</code> vs <code className="text-white">gpio.c:16</code>) so engineers inspect proof.
          </p>
        </div>
      </section>
    </div>
  );
};
