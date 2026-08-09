import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, ShieldCheck, Cpu, Layers, AlertCircle, 
  CheckCircle2, FileText, Code2, ArrowDown, Sparkles,
  Zap, Compass, ShieldAlert, GitCompare
} from 'lucide-react';

interface LandingPageProps {
  onAnalyzeProject: () => void;
  onLoadDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onAnalyzeProject,
  onLoadDemo
}) => {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [startLandingAnim, setStartLandingAnim] = useState<boolean>(false);

  useEffect(() => {
    // 2-second intro splash screen sequence
    // At t=1.8s (1800ms): fade out splash overlay & START 1.5-second landing animation!
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
      setStartLandingAnim(true);
    }, 1800);

    const hideTimer = setTimeout(() => {
      setShowIntro(false);
    }, 2400);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-bg-dark text-gray-100 font-sans select-none overflow-x-hidden relative">

      {/* ========================================================================= */}
      {/* 2-SECOND INTRO BRAND SPLASH OVERLAY                                       */}
      {/* ========================================================================= */}
      {showIntro && (
        <div 
          className={`fixed inset-0 z-50 bg-[#0B0D0F] flex flex-col items-center justify-center transition-opacity duration-700 select-none ${
            isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Subtle Ambient Radial Lighting */}
          <div className="absolute w-[500px] h-[500px] bg-tech-blue/20 rounded-full blur-3xl animate-pulse-glow" />

          <div className="relative z-10 flex flex-col items-center space-y-6">
            {/* F.png & W.png High-Impact Animated Logo */}
            <div className="animate-logo-intro font-anurati text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[0.2em] uppercase flex items-center gap-x-4">
              <div className="flex items-center">
                <img 
                  src="/F.png" 
                  alt="F" 
                  className="h-14 sm:h-16 lg:h-20 w-auto object-contain" 
                />
                <span className="text-tech-blue">IRE</span>
              </div>
              <div className="flex items-center">
                <img 
                  src="/W.png" 
                  alt="W" 
                  className="h-14 sm:h-16 lg:h-20 w-auto object-contain" 
                />
                <span className="text-tech-blue">HERE</span>
              </div>
            </div>

            {/* Tagline Subtitle Reveal */}
            <div className="animate-text-reveal text-xs font-semibold uppercase tracking-[0.3em] text-gray-400">
              HARDWARE–FIRMWARE VALIDATION PLATFORM
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HERO SECTION WITH 1.5S LANDING ENTRANCE (STARTS AFTER INTRO SPLASH)      */}
      {/* ========================================================================= */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 px-4 sm:px-8 max-w-7xl mx-auto">
        {/* Subtle Ambient Background Lighting with Pulsing Glow */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-tech-blue/15 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT: Copy & CTAs (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* Small Eyebrow Badge */}
            <div className={`inline-flex items-center space-x-2 px-3.5 py-1 bg-tech-blue/10 border border-tech-blue/30 rounded-full text-tech-blue text-[11px] font-semibold tracking-wider uppercase ${
              startLandingAnim ? 'animate-landing-15s' : 'opacity-0'
            }`}>
              <Zap className="w-3.5 h-3.5" />
              <span>HARDWARE–FIRMWARE VALIDATION</span>
            </div>

            {/* Website Name with F.png & W.png Logos + Cool Hover Effect */}
            <div className={`hover-brand-logo font-anurati text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[0.18em] uppercase flex items-center flex-wrap gap-x-3 sm:gap-x-4 leading-none cursor-pointer ${
              startLandingAnim ? 'animate-landing-15s' : 'opacity-0'
            }`}>
              <div className="flex items-center">
                <img 
                  src="/F.png" 
                  alt="F" 
                  className="h-10 sm:h-12 lg:h-14 w-auto object-contain shrink-0 mr-0.5" 
                />
                <span className="text-tech-blue">IRE</span>
              </div>
              <div className="flex items-center">
                <img 
                  src="/W.png" 
                  alt="W" 
                  className="h-10 sm:h-12 lg:h-14 w-auto object-contain shrink-0 mr-0.5" 
                />
                <span className="text-tech-blue">HERE</span>
              </div>
            </div>

            {/* Main Heading */}
            <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12] ${
              startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
            }`}>
              Make sure your hardware <br className="hidden sm:inline" />
              and firmware <span className="text-tech-blue">agree.</span>
            </h1>

            {/* Supporting Paragraph */}
            <p className={`text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed ${
              startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
            }`}>
              FirmWhere checks your hardware map against your firmware configuration and helps you catch conflicts before they become real hardware problems.
            </p>

            {/* CTA Row */}
            <div className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2 ${
              startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
            }`}>
              <button
                onClick={onAnalyzeProject}
                className="hover-btn-primary px-6 py-3.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-sm rounded-lg flex items-center justify-center space-x-2 transition shadow-lg shadow-tech-blue/25 group"
              >
                <span>Check a Project</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onLoadDemo}
                className="px-6 py-3.5 bg-bg-surface hover:bg-bg-elevated text-gray-200 hover:text-white font-semibold text-sm rounded-lg border border-border flex items-center justify-center space-x-2 transition hover:border-tech-blue/40"
              >
                <Layers className="w-4 h-4 text-tech-blue" />
                <span>Try a Sample Project</span>
              </button>
            </div>

            {/* Key Value Micro Badges */}
            <div className={`pt-4 flex flex-wrap items-center gap-6 text-xs text-gray-400 font-medium border-t border-border/60 ${
              startLandingAnim ? 'animate-landing-delay-3' : 'opacity-0'
            }`}>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                <span>100% Deterministic Engine</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                <span>Zero AI Re-evaluations</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                <span>Source Line Tracing</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Hero Engineering Visual with 1.5s 3D Perspective Entrance */}
          <div className={`lg:col-span-5 relative ${
            startLandingAnim ? 'animate-visual-3d-entry' : 'opacity-0'
          }`}>
            <div className="relative bg-bg-surface/90 border border-border rounded-xl p-5 shadow-2xl space-y-4 overflow-hidden backdrop-blur-sm hover-glow-card animate-float-slow">
              
              {/* Top Bar Decoration */}
              <div className="flex items-center justify-between border-b border-border/80 pb-3 text-xs text-gray-400">
                <div className="flex items-center space-x-2 font-mono text-[11px]">
                  <img src="/logo.png" alt="FirmWhere Logo" className="w-4 h-4 object-contain shrink-0" />
                  <span className="text-gray-200 font-semibold">FirmWhere Validation Pipeline</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 bg-bg-elevated border border-border rounded text-gray-400 font-mono">
                  STM32F446RE
                </span>
              </div>

              {/* Central Engineering System Flow Graphics */}
              <div className="space-y-3 py-1">
                {/* Hardware Map Input Card */}
                <div className="p-3 bg-bg-elevated/90 border border-border rounded-lg space-y-1.5 transition hover:border-tech-blue/50 hover:bg-bg-elevated">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-gray-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-tech-blue" />
                      Hardware Map (hardware_map_conflict.csv)
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">10 Signals</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                    <div className="px-2 py-1 bg-bg-surface rounded border border-border text-gray-300 flex justify-between">
                      <span className="text-gray-400">SPI_FLASH</span>
                      <span className="text-tech-blue font-bold">PA5</span>
                    </div>
                    <div className="px-2 py-1 bg-bg-surface rounded border border-border text-gray-300 flex justify-between">
                      <span className="text-gray-400">MPU6050 SCL</span>
                      <span className="text-tech-blue font-bold">PB6</span>
                    </div>
                  </div>
                </div>

                {/* Central Engine Checker Node */}
                <div className="relative py-2 flex items-center justify-center">
                  <div className="relative z-10 px-4 py-1.5 bg-tech-blue/20 border border-tech-blue/50 rounded-full text-tech-blue font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-tech-blue/10 hover:scale-105 transition-transform cursor-pointer">
                    <GitCompare className="w-4 h-4 animate-spin-slow" />
                    <span>Hardware ↔ Firmware Deterministic Check</span>
                  </div>
                </div>

                {/* Firmware Initialization Card */}
                <div className="p-3 bg-bg-elevated/90 border border-border rounded-lg space-y-1.5 transition hover:border-tech-blue/50 hover:bg-bg-elevated">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-gray-300 flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-tech-blue" />
                      Firmware C Init (firmware_conflict.c)
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">HAL C Code</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                    <div className="px-2 py-1 bg-bg-surface rounded border border-border text-gray-300 flex justify-between">
                      <span className="text-gray-400">PA5 Mode</span>
                      <span className="text-status-critical font-bold">GPIO_OUT</span>
                    </div>
                    <div className="px-2 py-1 bg-bg-surface rounded border border-border text-gray-300 flex justify-between">
                      <span className="text-gray-400">PB6 Mode</span>
                      <span className="text-status-critical font-bold">GPIO_OUT</span>
                    </div>
                  </div>
                </div>

                {/* Live Finding Result Floating Badge */}
                <div className="p-3 bg-bg-card border border-status-critical/40 rounded-lg flex items-center justify-between text-xs hover:border-status-critical transition">
                  <div className="flex items-center space-x-2.5">
                    <ShieldAlert className="w-4 h-4 text-status-critical shrink-0" />
                    <div>
                      <div className="font-semibold text-white">4 Problems Detected</div>
                      <div className="text-[11px] text-gray-400">PA5, PB6, PB7 Mismatches & DMA Collision</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-status-critical/15 text-status-critical text-[10px] font-bold border border-status-critical/30">
                    Action Required
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION BELOW HERO: CATCH PROBLEMS BEFORE BOARD BRING-UP                   */}
      {/* ========================================================================= */}
      <section id="product" className="py-20 bg-bg-surface/60 border-y border-border px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-14">
          
          {/* Header */}
          <div className={`text-center space-y-3 max-w-3xl mx-auto ${
            startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
          }`}>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Catch problems before board bring-up.
            </h2>
            <p className="text-base text-gray-300 leading-relaxed">
              FirmWhere compares your hardware assignments with your firmware configuration and highlights anything that doesn't agree.
            </p>
          </div>

          {/* Three Feature Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Block 1 */}
            <div className={`p-8 bg-bg-surface border border-border rounded-xl space-y-4 hover-glow-card group cursor-pointer ${
              startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
            }`}>
              <div className="w-12 h-12 rounded-lg bg-tech-blue/15 border border-tech-blue/30 flex items-center justify-center text-tech-blue group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-wide group-hover:text-tech-blue transition-colors">
                  CATCH CONFLICTS EARLY
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Find pin and resource conflicts before they become difficult hardware debugging problems on physical PCBs.
                </p>
              </div>
            </div>

            {/* Block 2 */}
            <div className={`p-8 bg-bg-surface border border-border rounded-xl space-y-4 hover-glow-card group cursor-pointer ${
              startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
            }`}>
              <div className="w-12 h-12 rounded-lg bg-tech-blue/15 border border-tech-blue/30 flex items-center justify-center text-tech-blue group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-wide group-hover:text-tech-blue transition-colors">
                  UNDERSTAND WHAT WENT WRONG
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Get a clear explanation of what doesn't match, why it matters, and what you can do to resolve it.
                </p>
              </div>
            </div>

            {/* Block 3 */}
            <div className={`p-8 bg-bg-surface border border-border rounded-xl space-y-4 hover-glow-card group cursor-pointer ${
              startLandingAnim ? 'animate-landing-delay-3' : 'opacity-0'
            }`}>
              <div className="w-12 h-12 rounded-lg bg-tech-blue/15 border border-tech-blue/30 flex items-center justify-center text-tech-blue group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-wide group-hover:text-tech-blue transition-colors">
                  SEE THE EVIDENCE
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Trace every result back to the hardware map line and firmware source code statement that caused it.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* PRODUCT WORKFLOW SECTION                                                  */}
      {/* ========================================================================= */}
      <section id="how-it-works" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto space-y-16">
        <div className={`text-center space-y-3 max-w-2xl mx-auto ${
          startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
        }`}>
          <div className="text-xs font-semibold text-tech-blue uppercase tracking-widest">
            ENGINEERING WORKFLOW
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Simple process. Deterministic validation.
          </h2>
          <p className="text-sm text-gray-400">
            Four clear steps to ensure your hardware schematic and C firmware initialization match cleanly.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className={`p-6 bg-bg-surface border border-border rounded-xl space-y-4 relative hover-glow-card cursor-pointer ${
            startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
          }`}>
            <div className="text-3xl font-extrabold text-tech-blue font-mono">01</div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-white">Upload Hardware</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Upload CSV or JSON hardware map detailing component pin connections.
              </p>
            </div>
            <div className="pt-2 text-[11px] font-mono text-gray-500">
              hardware_map_conflict.csv
            </div>
          </div>

          {/* Step 2 */}
          <div className={`p-6 bg-bg-surface border border-border rounded-xl space-y-4 relative hover-glow-card cursor-pointer ${
            startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
          }`}>
            <div className="text-3xl font-extrabold text-tech-blue font-mono">02</div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-white">Upload Firmware</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Upload C / C++ HAL source code files containing MCU initializations.
              </p>
            </div>
            <div className="pt-2 text-[11px] font-mono text-gray-500">
              firmware_conflict.c
            </div>
          </div>

          {/* Step 3 */}
          <div className={`p-6 bg-bg-surface border border-border rounded-xl space-y-4 relative hover-glow-card cursor-pointer ${
            startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
          }`}>
            <div className="text-3xl font-extrabold text-tech-blue font-mono">03</div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-white">FirmWhere Checks</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Validation engine compares Hardware ↔ Firmware assignments deterministically.
              </p>
            </div>
            <div className="pt-2 text-[11px] font-mono text-tech-blue">
              HardwareAssignment ↔ FirmwareAssignment
            </div>
          </div>

          {/* Step 4 */}
          <div className={`p-6 bg-bg-surface border border-border rounded-xl space-y-4 relative hover-glow-card cursor-pointer ${
            startLandingAnim ? 'animate-landing-delay-3' : 'opacity-0'
          }`}>
            <div className="text-3xl font-extrabold text-tech-blue font-mono">04</div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-white">Fix & Re-check</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Apply clear remediation steps before physical board bring-up.
              </p>
            </div>
            <div className="pt-2 text-[11px] font-mono text-status-success">
              ✓ Ready for Bring-up
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* RESULT PREVIEW SECTION                                                    */}
      {/* ========================================================================= */}
      <section id="validation" className="py-20 bg-bg-surface/50 border-y border-border px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          
          <div className={`text-center space-y-3 max-w-2xl mx-auto ${
            startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
          }`}>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              See what FirmWhere finds.
            </h2>
            <p className="text-sm text-gray-300">
              Clear, severity-based findings with human explanations and exact source line evidence.
            </p>
          </div>

          {/* Realistic Miniature Results Interface */}
          <div className={`bg-bg-surface border border-border rounded-xl p-6 shadow-2xl space-y-6 hover-glow-card ${
            startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
          }`}>
            
            {/* Header row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">Your project needs attention</h3>
                <p className="text-xs text-gray-400 mt-0.5">We found 4 problems that may affect how your project works.</p>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <span className="px-2.5 py-1 bg-status-critical/15 text-status-critical border border-status-critical/30 rounded font-semibold">
                  4 Problems
                </span>
                <span className="px-2.5 py-1 bg-status-success/15 text-status-success border border-status-success/30 rounded font-semibold">
                  1 Passed
                </span>
              </div>
            </div>

            {/* Sample Finding Cards */}
            <div className="space-y-3 font-sans text-xs">
              
              {/* PA5 Card */}
              <div className="p-4 bg-bg-elevated border border-status-critical/40 rounded-lg space-y-2 hover:border-status-critical transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-white px-2 py-0.5 bg-bg-surface border border-border rounded">
                      PA5
                    </span>
                    <span className="font-semibold text-white">Hardware and firmware don't match</span>
                  </div>
                  <span className="text-[10px] font-bold text-status-critical uppercase px-2 py-0.5 bg-status-critical/10 rounded">
                    Problem
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 bg-bg-surface rounded border border-border text-gray-300">
                    <span className="text-gray-400">Hardware Expectation:</span> Flash memory — Clock signal
                  </div>
                  <div className="p-2 bg-bg-surface rounded border border-border text-gray-300">
                    <span className="text-gray-400">Firmware Configuration:</span> General-purpose output
                  </div>
                </div>
              </div>

              {/* PB6 Card */}
              <div className="p-4 bg-bg-elevated border border-status-critical/40 rounded-lg space-y-2 hover:border-status-critical transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-white px-2 py-0.5 bg-bg-surface border border-border rounded">
                      PB6
                    </span>
                    <span className="font-semibold text-white">Hardware and firmware don't match</span>
                  </div>
                  <span className="text-[10px] font-bold text-status-critical uppercase px-2 py-0.5 bg-status-critical/10 rounded">
                    Problem
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 bg-bg-surface rounded border border-border text-gray-300">
                    <span className="text-gray-400">Hardware Expectation:</span> MPU6050 / OLED — I2C1 SCL
                  </div>
                  <div className="p-2 bg-bg-surface rounded border border-border text-gray-300">
                    <span className="text-gray-400">Firmware Configuration:</span> General-purpose output
                  </div>
                </div>
              </div>

              {/* DMA Card */}
              <div className="p-4 bg-bg-elevated border border-status-critical/40 rounded-lg space-y-2 hover:border-status-critical transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-white px-2 py-0.5 bg-bg-surface border border-border rounded">
                      DMA2_Stream2 / Channel 3
                    </span>
                    <span className="font-semibold text-white">Two features are using the same resource</span>
                  </div>
                  <span className="text-[10px] font-bold text-status-critical uppercase px-2 py-0.5 bg-status-critical/10 rounded">
                    Problem
                  </span>
                </div>
                <div className="p-2 bg-bg-surface rounded border border-border text-[11px] text-gray-300">
                  <span className="text-gray-400">Firmware Conflict:</span> Shared by SPI1 RX ↔ USART1 RX
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* TRUST / POSITIONING SECTION                                               */}
      {/* ========================================================================= */}
      <section id="supported-boards" className="py-20 px-4 sm:px-8 max-w-6xl mx-auto space-y-8 text-center">
        <h3 className={`text-xl sm:text-2xl font-bold text-white tracking-tight max-w-2xl mx-auto ${
          startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
        }`}>
          Built for engineers who care about getting hardware and firmware right the first time.
        </h3>

        {/* Capability Chips */}
        <div className={`flex flex-wrap items-center justify-center gap-3 max-w-3xl mx-auto pt-2 ${
          startLandingAnim ? 'animate-landing-delay-2' : 'opacity-0'
        }`}>
          {[
            "STM32F4 Family",
            "C / C++ HAL",
            "Hardware Maps (CSV/JSON)",
            "GPIO Pin Validation",
            "DMA Stream & Channel Collision",
            "Source Evidence Tracing",
            "Open-Drain Bus Sharing",
            "Software SPI CS Compatibility"
          ].map((cap, idx) => (
            <div
              key={idx}
              className="px-4 py-2 bg-bg-surface border border-border hover:border-tech-blue/50 rounded-lg text-xs font-semibold text-gray-300 transition hover:scale-105 hover:text-white cursor-pointer"
            >
              {cap}
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* FINAL CTA SECTION                                                         */}
      {/* ========================================================================= */}
      <section className="py-20 bg-gradient-to-b from-bg-surface to-bg-dark border-t border-border px-4 sm:px-8 text-center">
        <div className={`max-w-3xl mx-auto space-y-6 ${
          startLandingAnim ? 'animate-landing-delay-1' : 'opacity-0'
        }`}>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to check your project?
          </h2>
          <p className="text-base text-gray-300 leading-relaxed">
            Upload your hardware map and firmware files to see what FirmWhere finds before board bring-up.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onAnalyzeProject}
              className="hover-btn-primary w-full sm:w-auto px-8 py-3.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-sm rounded-lg flex items-center justify-center space-x-2 transition shadow-xl shadow-tech-blue/25 group"
            >
              <span>Check a Project</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onLoadDemo}
              className="w-full sm:w-auto px-8 py-3.5 bg-bg-surface hover:bg-bg-elevated text-gray-200 hover:text-white font-semibold text-sm rounded-lg border border-border flex items-center justify-center space-x-2 transition hover:border-tech-blue/40"
            >
              <Layers className="w-4 h-4 text-tech-blue" />
              <span>Try a Sample Project</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
