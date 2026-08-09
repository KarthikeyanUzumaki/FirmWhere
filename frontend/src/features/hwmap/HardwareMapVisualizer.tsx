import React, { useState, useMemo } from 'react';
import { 
  Network, Search, ZoomIn, ZoomOut, RotateCcw, Cpu, Layers, 
  AlertTriangle, CheckCircle2, AlertCircle, ArrowRight, Upload, 
  Code2, ExternalLink, Activity, Sparkles, Filter, X
} from 'lucide-react';
import { Project, AnalysisResult, HardwareAssignment } from '../../types';
import { ModalPortal } from '../../components/ui/ModalPortal';

interface HardwareMapVisualizerProps {
  project: Project | null;
  analysisResult: AnalysisResult | null;
  onOpenPinMapping: () => void;
  onOpenResults: () => void;
  onOpenInEditor: (filename: string, line: number) => void;
  onOpenMCU: (pinName: string) => void;
  onUploadRedirect: () => void;
  onChangeMCU?: () => void;
}

interface ComponentNodeData {
  component: string;
  interfaceName: string;
  assignments: HardwareAssignment[];
  hasConflict: boolean;
}

interface BusGroupData {
  interfaceName: string;
  components: string[];
  pins: string[];
  isSharedBus: boolean;
}

export const HardwareMapVisualizer: React.FC<HardwareMapVisualizerProps> = ({
  project,
  analysisResult,
  onOpenPinMapping,
  onOpenResults,
  onOpenInEditor,
  onOpenMCU,
  onUploadRedirect,
  onChangeMCU
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedInterface, setSelectedInterface] = useState<string>('All');
  const [hoveredEntity, setHoveredEntity] = useState<{ type: 'pin' | 'component' | 'bus'; id: string } | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<ComponentNodeData | null>(null);
  const [selectedPin, setSelectedPin] = useState<{ pin: string; assignment?: HardwareAssignment; findingLine?: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const isArchitectureMismatch = analysisResult?.status === 'architecture_mismatch' || 
    (analysisResult?.architectureCheck && !analysisResult.architectureCheck.compatible);

  // Extract assignments from project hardware map resources
  const assignments: HardwareAssignment[] = useMemo(() => {
    if (!project) return [];
    return project.hardwareResources || [];
  }, [project]);

  // Group assignments into unique components
  const componentNodes = useMemo<ComponentNodeData[]>(() => {
    const map = new Map<string, HardwareAssignment[]>();
    assignments.forEach((a) => {
      const existing = map.get(a.component) || [];
      existing.push(a);
      map.set(a.component, existing);
    });

    const nodes: ComponentNodeData[] = [];
    map.forEach((componentAssignments, componentName) => {
      const interfaceName = componentAssignments[0]?.interface || 'GPIO';
      const hasConflict = componentAssignments.some((a) => {
        const pinInfo = analysisResult?.pinStatusMap?.[a.pin];
        return pinInfo?.status === 'conflict';
      });

      nodes.push({
        component: componentName,
        interfaceName,
        assignments: componentAssignments,
        hasConflict
      });
    });

    return nodes;
  }, [assignments, analysisResult]);

  // Group assignments into buses/interfaces
  const busGroups = useMemo<BusGroupData[]>(() => {
    const map = new Map<string, { components: Set<string>; pins: Set<string> }>();
    assignments.forEach((a) => {
      const iface = a.interface || 'GPIO';
      const entry = map.get(iface) || { components: new Set(), pins: new Set() };
      entry.components.add(a.component);
      entry.pins.add(a.pin);
      map.set(iface, entry);
    });

    const groups: BusGroupData[] = [];
    map.forEach((data, iface) => {
      groups.push({
        interfaceName: iface,
        components: Array.from(data.components),
        pins: Array.from(data.pins),
        isSharedBus: data.components.size > 1
      });
    });

    return groups;
  }, [assignments]);

  // List of unique active MCU pins
  const mcuPins = useMemo(() => {
    const pinMap = new Map<string, HardwareAssignment[]>();
    assignments.forEach((a) => {
      const existing = pinMap.get(a.pin) || [];
      existing.push(a);
      pinMap.set(a.pin, existing);
    });

    return Array.from(pinMap.entries()).map(([pin, pinAssignments]) => {
      const pinInfo = analysisResult?.pinStatusMap?.[pin];
      const status = pinInfo?.status || 'unassigned';
      const finding = analysisResult?.findings.find((f) => f.resource === pin);
      return {
        pin,
        assignments: pinAssignments,
        status,
        finding
      };
    });
  }, [assignments, analysisResult]);

  // Dynamically extract all available interfaces for filter chips
  const availableInterfaces = useMemo(() => {
    const set = new Set<string>();
    set.add('All');
    assignments.forEach((a) => {
      if (a.interface) set.add(a.interface);
    });
    return Array.from(set);
  }, [assignments]);

  // Check if an entity matches search & filters
  const isMatch = (item: { component?: string; pin?: string; interfaceName?: string }) => {
    if (selectedInterface !== 'All') {
      if (item.interfaceName && item.interfaceName !== selectedInterface) {
        return false;
      }
    }

    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();

    if (item.component && item.component.toLowerCase().includes(query)) return true;
    if (item.pin && item.pin.toLowerCase().includes(query)) return true;
    if (item.interfaceName && item.interfaceName.toLowerCase().includes(query)) return true;

    return false;
  };

  const getInterfaceColor = (iface: string) => {
    if (iface.startsWith('SPI')) return '#3B82F6'; // Tech Blue
    if (iface.startsWith('I2C')) return '#818CF8'; // Indigo
    if (iface.startsWith('UART') || iface.startsWith('USART')) return '#38BDF8'; // Sky Blue
    return '#94A3B8'; // Slate Gray for GPIO
  };

  // Render empty state if no hardware assignments
  if (!project || assignments.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-6 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-tech-blue/15 border border-tech-blue/30 flex items-center justify-center text-tech-blue mx-auto">
          <Network className="w-8 h-8" />
        </div>
        <div className="space-y-2 max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-white">Hardware Map Visualizer</h2>
          <p className="text-sm text-gray-400">
            Upload a hardware map to see how your components connect to the MCU pins and interfaces.
          </p>
        </div>
        <button
          onClick={onUploadRedirect}
          className="hover-btn-primary px-6 py-3 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-xs rounded-lg inline-flex items-center space-x-2 transition shadow-lg shadow-tech-blue/25"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Hardware Map</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-xs select-none pb-12">
      
      {/* ========================================================================= */}
      {/* PAGE HEADER & SUBTITLE                                                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Network className="w-5 h-5 text-tech-blue" />
            <h1 className="text-xl font-bold text-white tracking-tight">Hardware Map</h1>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            See how your components connect to the MCU pins and interfaces.
          </p>
        </div>

        {/* MCU Target Pill Badge */}
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg shrink-0">
          <Cpu className="w-4 h-4 text-tech-blue" />
          <span className="text-gray-400 text-xs">Target MCU:</span>
          <span className="font-mono font-bold text-white text-xs">{project.mcuTarget}</span>
          <span className="text-[10px] text-gray-500 font-mono">({mcuPins.length} Active Pins)</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CONTROL BAR: SEARCH, INTERFACE FILTERS & ZOOM CONTROLS                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-3 bg-bg-surface border border-border rounded-xl">
        
        {/* Left: Search Field & Interface Filter Chips */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          {/* Search Field */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search components, pins or signals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tech-blue transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Interface Filter Chips */}
          <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
            <span className="text-[11px] text-gray-400 font-semibold mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-tech-blue" />
              Filter:
            </span>
            {availableInterfaces.map((iface) => (
              <button
                key={iface}
                onClick={() => setSelectedInterface(iface)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition shrink-0 ${
                  selectedInterface === iface
                    ? 'bg-tech-blue text-white shadow-sm'
                    : 'bg-bg-elevated text-gray-400 hover:text-white hover:bg-border'
                }`}
              >
                {iface}
              </button>
            ))}
          </div>
        </div>

        {/* Right: View Zoom Controls */}
        <div className="flex items-center space-x-1.5 self-end lg:self-center">
          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 0.15, 1.4))}
            className="p-1.5 bg-bg-elevated hover:bg-border border border-border rounded text-gray-300 hover:text-white transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 0.15, 0.7))}
            className="p-1.5 bg-bg-elevated hover:bg-border border border-border rounded text-gray-300 hover:text-white transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-1.5 bg-bg-elevated hover:bg-border border border-border rounded text-gray-300 hover:text-white transition"
            title="Reset Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP & TABLET DYNAMIC GRAPH VISUALIZER CONTAINER                        */}
      {/* ========================================================================= */}
      <div className="hidden md:block relative bg-bg-surface border border-border rounded-xl p-6 min-h-[580px] overflow-hidden shadow-2xl">
        
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(#FFFFFF 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        {/* Scaled Graph Canvas */}
        <div 
          className="relative transition-transform duration-300 origin-top-left"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <div className="grid grid-cols-12 gap-8 items-start relative z-10">
            
            {/* ------------------------------------------------------------------- */}
            {/* LEFT COLUMN (Cols 1-4): CENTRAL MCU NODE & ACTIVE PINS              */}
            {/* ------------------------------------------------------------------- */}
            <div className="col-span-4 space-y-4">
              {/* Central MCU Card */}
              <div className="p-4 bg-bg-elevated border-2 border-tech-blue/60 rounded-xl space-y-3 shadow-lg shadow-tech-blue/10 relative group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-tech-blue/20 border border-tech-blue/40 flex items-center justify-center text-tech-blue font-bold">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white font-mono">{project.mcuTarget}</div>
                      <div className="text-[10px] text-gray-400">LQFP64 Microcontroller</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-tech-blue/15 text-tech-blue border border-tech-blue/30 rounded text-[10px] font-mono font-bold">
                    Central Node
                  </span>
                </div>

                <div className="pt-2 border-t border-border/80 flex justify-between text-[11px] text-gray-400">
                  <span>Assigned Pins: <strong className="text-white font-mono">{mcuPins.length}</strong></span>
                  <span>Conflicts: <strong className="text-status-critical font-mono">{analysisResult?.summary.criticalCount || 0}</strong></span>
                </div>
              </div>

              {/* MCU Pins List */}
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-1">
                  Active MCU Pins
                </div>

                {mcuPins.map(({ pin, assignments: pinAssigns, status, finding }) => {
                  const match = isMatch({ pin, interfaceName: pinAssigns[0]?.interface });
                  const isHovered = hoveredEntity?.type === 'pin' && hoveredEntity.id === pin;
                  const isCritical = status === 'conflict';

                  return (
                    <div
                      key={pin}
                      onMouseEnter={() => setHoveredEntity({ type: 'pin', id: pin })}
                      onMouseLeave={() => setHoveredEntity(null)}
                      onClick={() => setSelectedPin({ pin, assignment: pinAssigns[0], findingLine: finding?.evidence?.[0]?.line })}
                      className={`p-2.5 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-all ${
                        !match ? 'opacity-25' : isHovered ? 'border-tech-blue bg-bg-card shadow-md scale-[1.02]' : 'bg-bg-elevated border-border hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-status-critical animate-pulse' : 'bg-status-success'}`} />
                        <span className="font-mono font-bold text-white text-xs px-1.5 py-0.5 bg-bg-surface border border-border rounded">
                          {pin}
                        </span>
                        <div className="truncate max-w-[130px]">
                          <span className="text-gray-300 font-medium text-[11px]">
                            {pinAssigns.map((a) => a.signal).join(', ')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] text-gray-400 font-mono">
                          {pinAssigns[0]?.interface}
                        </span>
                        {isCritical && (
                          <span className="px-1.5 py-0.5 bg-status-critical/15 text-status-critical rounded text-[10px] font-bold">
                            ⚠ Problem
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* CENTER COLUMN (Cols 5-7): INTERFACE & SHARED BUS NODES               */}
            {/* ------------------------------------------------------------------- */}
            <div className="col-span-3 space-y-4 pt-4">
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">
                Buses & Interfaces
              </div>

              <div className="space-y-4">
                {busGroups.map((group) => {
                  const match = isMatch({ interfaceName: group.interfaceName });
                  const isHovered = hoveredEntity?.type === 'bus' && hoveredEntity.id === group.interfaceName;
                  const color = getInterfaceColor(group.interfaceName);

                  return (
                    <div
                      key={group.interfaceName}
                      onMouseEnter={() => setHoveredEntity({ type: 'bus', id: group.interfaceName })}
                      onMouseLeave={() => setHoveredEntity(null)}
                      className={`p-3 rounded-xl border text-xs space-y-2 cursor-pointer transition-all ${
                        !match ? 'opacity-25' : isHovered ? 'border-tech-blue bg-bg-card shadow-lg scale-[1.03]' : 'bg-bg-elevated border-border hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-white text-xs flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                          {group.interfaceName}
                        </span>
                        {group.isSharedBus ? (
                          <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 rounded-full text-[10px] font-semibold">
                            Shared Bus
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-bg-surface border border-border text-gray-400 rounded-full text-[10px]">
                            Dedicated
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-400 space-y-1">
                        <div>Connected Pins: <span className="font-mono text-gray-200">{group.pins.join(', ')}</span></div>
                        <div>Connected Devices: <span className="font-medium text-tech-blue">{group.components.join(', ')}</span></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* RIGHT COLUMN (Cols 8-12): HARDWARE COMPONENT CARDS                   */}
            {/* ------------------------------------------------------------------- */}
            <div className="col-span-5 space-y-4 pt-4">
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-right">
                Hardware Components
              </div>

              <div className="space-y-4">
                {componentNodes.map((node) => {
                  const match = isMatch({ component: node.component, interfaceName: node.interfaceName });
                  const isHovered = hoveredEntity?.type === 'component' && hoveredEntity.id === node.component;

                  return (
                    <div
                      key={node.component}
                      onMouseEnter={() => setHoveredEntity({ type: 'component', id: node.component })}
                      onMouseLeave={() => setHoveredEntity(null)}
                      onClick={() => setSelectedComponent(node)}
                      className={`p-4 bg-bg-elevated border rounded-xl space-y-3 cursor-pointer transition-all ${
                        !match ? 'opacity-25' : isHovered ? 'border-tech-blue bg-bg-card shadow-xl scale-[1.02]' : 'border-border hover:border-gray-500'
                      }`}
                    >
                      {/* Component Header */}
                      <div className="flex items-center justify-between border-b border-border pb-2">
                        <div>
                          <div className="font-bold text-sm text-white flex items-center gap-2">
                            <span>{node.component}</span>
                            {node.hasConflict ? (
                              <span className="px-2 py-0.5 bg-status-critical/15 text-status-critical border border-status-critical/30 rounded text-[10px] font-bold">
                                🔴 Problem
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-status-success/15 text-status-success border border-status-success/30 rounded text-[10px] font-bold">
                                🟢 OK
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-gray-400 font-mono">
                            Interface: {node.interfaceName}
                          </div>
                        </div>

                        <button 
                          className="p-1.5 text-gray-400 hover:text-white bg-bg-surface hover:bg-border border border-border rounded"
                          title="View Component Details"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Signals to Pins List */}
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        {node.assignments.map((a, idx) => {
                          const pinInfo = analysisResult?.pinStatusMap?.[a.pin];
                          const isCrit = pinInfo?.status === 'conflict';
                          return (
                            <div 
                              key={idx} 
                              className={`p-2 rounded border flex items-center justify-between font-mono ${
                                isCrit ? 'bg-status-critical/10 border-status-critical/30 text-status-critical' : 'bg-bg-surface border-border text-gray-300'
                              }`}
                            >
                              <span className="text-gray-400">{a.signal}</span>
                              <span className="text-gray-400">→</span>
                              <span className="font-bold text-white">{a.pin}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MOBILE RESPONSIVE FALLBACK: VERTICAL RELATIONSHIP TREE CARDS             */}
      {/* ========================================================================= */}
      <div className="block md:hidden space-y-4">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Component ↔ Pin Relationship Tree
        </div>

        {componentNodes.map((node) => (
          <div 
            key={node.component} 
            onClick={() => setSelectedComponent(node)}
            className="p-4 bg-bg-surface border border-border rounded-xl space-y-3 cursor-pointer active:scale-[0.99] transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-white">{node.component}</h3>
                <span className="text-[11px] text-tech-blue font-mono">Interface: {node.interfaceName}</span>
              </div>
              {node.hasConflict ? (
                <span className="px-2 py-0.5 bg-status-critical/15 text-status-critical border border-status-critical/30 rounded text-[10px] font-bold">
                  ⚠ Problem
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-status-success/15 text-status-success border border-status-success/30 rounded text-[10px] font-bold">
                  ✓ OK
                </span>
              )}
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              {node.assignments.map((a, idx) => (
                <div key={idx} className="p-2 bg-bg-elevated rounded border border-border flex items-center justify-between text-gray-300">
                  <span className="text-gray-400">{a.signal}</span>
                  <span className="text-tech-blue font-bold">MCU Pin {a.pin}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* COMPONENT DETAIL SIDE PANEL DRAWER MODAL                                   */}
      {/* ========================================================================= */}
      {selectedComponent && (
        <ModalPortal onClose={() => setSelectedComponent(null)}>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-bg-surface border border-border rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setSelectedComponent(null)}
              className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-white rounded bg-bg-elevated border border-border"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-white">{selectedComponent.component}</h3>
                <span className="px-2.5 py-0.5 bg-tech-blue/15 text-tech-blue border border-tech-blue/30 rounded text-xs font-mono font-semibold">
                  {selectedComponent.interfaceName}
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Hardware component details and pin signal connections.
              </p>
            </div>

            {/* Signal Mappings */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-300">Signal Assignments & Status</div>
              <div className="space-y-2">
                {selectedComponent.assignments.map((a, idx) => {
                  const pinInfo = analysisResult?.pinStatusMap?.[a.pin];
                  const finding = analysisResult?.findings.find((f) => f.resource === a.pin);
                  const isCrit = pinInfo?.status === 'conflict';

                  return (
                    <div key={idx} className="p-3 bg-bg-elevated border border-border rounded-lg space-y-1 text-xs font-mono">
                      <div className="flex items-center justify-between text-gray-200">
                        <span>Signal: <strong className="text-tech-blue">{a.signal}</strong></span>
                        <span>MCU Pin: <strong className="text-white">{a.pin}</strong></span>
                      </div>

                      {finding ? (
                        <div className="text-[11px] text-status-critical font-sans pt-1 border-t border-border flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{finding.title}: {finding.reason}</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-status-success font-sans pt-1 border-t border-border flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Hardware & Firmware configuration match cleanly.</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="pt-3 border-t border-border flex flex-col sm:flex-row gap-2 justify-end">
              <button
                onClick={() => {
                  setSelectedComponent(null);
                  onOpenPinMapping();
                }}
                className="px-4 py-2 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white font-semibold text-xs rounded-lg border border-border flex items-center justify-center space-x-1.5 transition"
              >
                <Layers className="w-3.5 h-3.5 text-tech-blue" />
                <span>View Pin Mapping Matrix</span>
              </button>

              <button
                onClick={() => {
                  setSelectedComponent(null);
                  onOpenResults();
                }}
                className="px-4 py-2 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-xs rounded-lg flex items-center justify-center space-x-1.5 transition shadow-sm"
              >
                <span>View Problems</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* ========================================================================= */}
      {/* MCU PIN DETAIL MODAL                                                      */}
      {/* ========================================================================= */}
      {selectedPin && (
        <ModalPortal onClose={() => setSelectedPin(null)}>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-bg-surface border border-border rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setSelectedPin(null)}
              className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-white rounded bg-bg-elevated border border-border"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-white text-base px-2 py-0.5 bg-bg-elevated border border-border rounded">
                  {selectedPin.pin}
                </span>
                <h3 className="text-lg font-bold text-white">MCU Pin Inspector</h3>
              </div>
              <p className="text-xs text-gray-400">
                Hardware expectation and firmware HAL configuration status.
              </p>
            </div>

            {/* Pin Details */}
            {selectedPin.assignment && (
              <div className="p-4 bg-bg-elevated border border-border rounded-lg space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-400">Connected Component:</span>
                    <div className="font-bold text-white font-mono">{selectedPin.assignment.component}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Interface & Signal:</span>
                    <div className="font-bold text-tech-blue font-mono">{selectedPin.assignment.interface} — {selectedPin.assignment.signal}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-border text-[11px]">
                  <span className="text-gray-400">Hardware Expectation:</span>
                  <div className="font-mono text-gray-200">{selectedPin.assignment.userLabel || 'Standard Function'}</div>
                </div>
              </div>
            )}

            {/* Direct Actions */}
            <div className="pt-3 border-t border-border flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => {
                  const p = selectedPin.pin;
                  setSelectedPin(null);
                  onOpenMCU(p);
                }}
                className="px-3 py-2 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white font-semibold text-xs rounded-lg border border-border flex items-center space-x-1.5 transition"
              >
                <Cpu className="w-3.5 h-3.5 text-tech-blue" />
                <span>View MCU Pinout</span>
              </button>

              {selectedPin.assignment && (
                <button
                  onClick={() => {
                    const line = selectedPin.findingLine || 1;
                    setSelectedPin(null);
                    onOpenInEditor('firmware_conflict.c', line);
                  }}
                  className="px-3 py-2 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white font-semibold text-xs rounded-lg border border-border flex items-center space-x-1.5 transition"
                >
                  <Code2 className="w-3.5 h-3.5 text-tech-blue" />
                  <span>Open in Firmware</span>
                </button>
              )}

              <button
                onClick={() => {
                  setSelectedPin(null);
                  onOpenResults();
                }}
                className="px-4 py-2 bg-tech-blue hover:bg-blue-600 text-white font-semibold text-xs rounded-lg flex items-center space-x-1.5 transition shadow-sm"
              >
                <span>View Problems</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

    </div>
  );
};
