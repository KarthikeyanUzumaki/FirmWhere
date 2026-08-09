import React, { useState } from 'react';
import { 
  Search, ShieldAlert, CheckCircle2, Info, ArrowRight, 
  FileText, Code2, Cpu, Filter, Layers, ExternalLink, X, AlertTriangle
} from 'lucide-react';
import { Project, AnalysisResult, HardwareAssignment, FirmwareAssignment, Finding } from '../../types';
import { ModalPortal } from '../../components/ui/ModalPortal';

interface PinMappingTableProps {
  project: Project | null;
  analysisResult: AnalysisResult | null;
  onOpenFinding?: (finding: Finding) => void;
  onOpenInEditor?: (filename: string, line: number) => void;
  onOpenMCU?: (pinName: string) => void;
  onChangeMCU?: () => void;
  onUploadRedirect?: () => void;
}

export const PinMappingTable: React.FC<PinMappingTableProps> = ({
  project,
  analysisResult,
  onOpenFinding,
  onOpenInEditor,
  onOpenMCU,
  onChangeMCU,
  onUploadRedirect
}) => {
  const [selectedTab, setSelectedTab] = useState<'all' | 'critical' | 'passed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRowPin, setSelectedRowPin] = useState<string | null>(null);

  const isArchitectureMismatch = analysisResult?.status === 'architecture_mismatch' || 
    (analysisResult?.architectureCheck && !analysisResult.architectureCheck.compatible);



  const hwAssignments = project?.hardwareResources || [];
  const fwAssignments = project?.firmwareResources || [];
  const pinStatusMap = analysisResult?.pinStatusMap || {};
  const findings = analysisResult?.findings || [];

  // Combine hardware and firmware assignments by hardware resource
  const mappedItems = hwAssignments.map(hw => {
    const pClean = hw.pin.toUpperCase();
    const pinStatus = pinStatusMap[pClean];
    const fwItems = fwAssignments.filter(fw => fw.pin.toUpperCase() === pClean);
    const fwRep = fwItems[0];

    // Check if this pin has a critical finding
    const activeFinding = findings.find(f => 
      f.resource.toUpperCase() === pClean && f.severity === 'critical'
    );

    const isConflict = !!activeFinding || pinStatus?.status === 'conflict';
    const isPassed = !isConflict && (pinStatus?.status === 'ok' || pinStatus?.status === 'unassigned' || !pinStatus);

    return {
      id: `${hw.pin}-${hw.component}-${hw.signal}`,
      pin: hw.pin,
      component: hw.component,
      signal: hw.signal,
      interface: hw.interface,
      userLabel: hw.userLabel,
      hwSourceFile: hw.source_file,
      hwLineNumber: hw.line_number,
      firmwareLabel: fwRep ? fwRep.userLabel : (pinStatus?.firmwareSignal || "No firmware init found"),
      fwSourceFile: fwRep?.source_file || "firmware_conflict.c",
      fwLineNumber: fwRep?.line_number || 1,
      status: isConflict ? ('conflict' as const) : ('ok' as const),
      activeFinding
    };
  });

  // Filter items
  const filteredItems = mappedItems.filter(item => {
    const matchesTab = 
      selectedTab === 'all' ||
      (selectedTab === 'critical' && item.status === 'conflict') ||
      (selectedTab === 'passed' && item.status === 'ok');

    const q = searchQuery.toLowerCase();
    const matchesQuery = searchQuery === '' ||
      item.pin.toLowerCase().includes(q) ||
      item.component.toLowerCase().includes(q) ||
      item.signal.toLowerCase().includes(q) ||
      item.interface.toLowerCase().includes(q) ||
      item.userLabel.toLowerCase().includes(q) ||
      item.firmwareLabel.toLowerCase().includes(q);

    return matchesTab && matchesQuery;
  });

  const selectedItem = mappedItems.find(i => i.pin === selectedRowPin) || null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2 font-sans select-none text-xs">
      
      {/* Header Banner */}
      <div className="p-4 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-tech-blue" />
            Hardware Pin Mapping & Resource Matrix
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Trace component signals to physical MCU pins and compare against HAL firmware configurations.
          </p>
        </div>

        {/* Count Summary Badges */}
        <div className="flex items-center space-x-2 text-xs shrink-0">
          <span className="px-2.5 py-1 bg-status-critical/15 text-status-critical border border-status-critical/30 rounded font-semibold">
            {mappedItems.filter(i => i.status === 'conflict').length} Mismatches
          </span>
          <span className="px-2.5 py-1 bg-status-success/15 text-status-success border border-status-success/30 rounded font-semibold">
            {mappedItems.filter(i => i.status === 'ok').length} Valid Mappings
          </span>
        </div>
      </div>

      {/* Toolbar: Search + Filter Tabs */}
      <div className="p-3 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex items-center space-x-1 w-full sm:w-auto">
          {[
            { id: 'all', label: `All (${mappedItems.length})` },
            { id: 'critical', label: `Needs Attention (${mappedItems.filter(i => i.status === 'conflict').length})` },
            { id: 'passed', label: `Looks Good (${mappedItems.filter(i => i.status === 'ok').length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                selectedTab === tab.id
                  ? 'bg-tech-blue text-white shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-bg-elevated'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search pin, component, signal, interface..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tech-blue transition"
          />
        </div>
      </div>

      {/* Main Container: Desktop Table + Mobile Cards */}
      <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
        
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg-elevated border-b border-border text-gray-400 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Pin</th>
                <th className="py-3 px-4">Component</th>
                <th className="py-3 px-4">Signal</th>
                <th className="py-3 px-4">Interface</th>
                <th className="py-3 px-4">Firmware Config</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredItems.map(item => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedRowPin(item.pin)}
                  className={`hover:bg-bg-elevated/60 transition cursor-pointer ${
                    selectedRowPin === item.pin ? 'bg-bg-elevated border-l-2 border-tech-blue' : ''
                  }`}
                >
                  {/* Pin */}
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    <span className="px-2 py-0.5 bg-bg-elevated border border-border rounded">
                      {item.pin}
                    </span>
                  </td>

                  {/* Component */}
                  <td className="py-3 px-4 text-gray-200 font-medium">{item.component}</td>

                  {/* Signal */}
                  <td className="py-3 px-4 text-gray-300 font-mono text-[11px]">{item.signal}</td>

                  {/* Interface */}
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-tech-blue/10 text-tech-blue border border-tech-blue/20 rounded font-mono text-[10px]">
                      {item.interface}
                    </span>
                  </td>

                  {/* Firmware Config */}
                  <td className="py-3 px-4 text-gray-300 max-w-xs truncate">
                    {item.firmwareLabel}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                      item.status === 'conflict'
                        ? 'bg-status-critical/15 text-status-critical border-status-critical/30'
                        : 'bg-status-success/15 text-status-success border-status-success/30'
                    }`}>
                      {item.status === 'conflict' ? (
                        <>
                          <ShieldAlert className="w-3 h-3" />
                          <span>Needs Attention</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Looks Good</span>
                        </>
                      )}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right space-x-1">
                    {onOpenInEditor && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onOpenInEditor(item.fwSourceFile, item.fwLineNumber);
                        }}
                        className="px-2.5 py-1 bg-tech-blue/15 hover:bg-tech-blue/30 text-tech-blue rounded border border-tech-blue/30 text-[11px] font-medium transition"
                      >
                        Code
                      </button>
                    )}
                    {onOpenMCU && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onOpenMCU(item.pin);
                        }}
                        className="px-2.5 py-1 bg-bg-elevated hover:bg-border text-gray-300 rounded border border-border text-[11px] font-medium transition"
                      >
                        MCU
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List View (< md) */}
        <div className="block md:hidden p-3 space-y-3">
          {filteredItems.map(item => (
            <div
              key={item.id}
              onClick={() => setSelectedRowPin(item.pin)}
              className="p-4 bg-bg-elevated border border-border rounded-lg space-y-3 active:border-tech-blue/60 transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-white px-2 py-0.5 bg-bg-surface border border-border rounded text-sm">
                  {item.pin}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                  item.status === 'conflict'
                    ? 'bg-status-critical/15 text-status-critical border-status-critical/30'
                    : 'bg-status-success/15 text-status-success border-status-success/30'
                }`}>
                  {item.status === 'conflict' ? 'Needs Attention' : 'Looks Good'}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between text-gray-200">
                  <span className="font-bold">{item.component}</span>
                  <span className="font-mono text-tech-blue">{item.interface} · {item.signal}</span>
                </div>
                <div className="text-gray-400 text-[11px]">
                  Firmware: <span className="text-white">{item.firmwareLabel}</span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border/50">
                {onOpenInEditor && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onOpenInEditor(item.fwSourceFile, item.fwLineNumber);
                    }}
                    className="px-3 py-1 bg-tech-blue text-white rounded font-semibold text-xs"
                  >
                    Open in code
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Selected Row Detail Panel Drawer */}
      {selectedItem && (
        <ModalPortal onClose={() => setSelectedRowPin(null)}>
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-bg-surface border border-border rounded-lg max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2.5">
                <span className="font-mono font-bold text-white px-2.5 py-1 bg-bg-elevated border border-border rounded text-sm">
                  {selectedItem.pin}
                </span>
                <div>
                  <h3 className="font-bold text-white text-sm">{selectedItem.component} Mapping</h3>
                  <p className="text-[11px] text-gray-400">{selectedItem.interface} {selectedItem.signal}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRowPin(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                <div className="text-[10px] text-gray-400 uppercase">Hardware Expectation</div>
                <div className="font-semibold text-white">{selectedItem.userLabel}</div>
                <div className="text-gray-400 font-mono text-[11px]">Source: {selectedItem.hwSourceFile}:{selectedItem.hwLineNumber}</div>
              </div>

              <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                <div className="text-[10px] text-gray-400 uppercase">Firmware Configuration</div>
                <div className="font-semibold text-white">{selectedItem.firmwareLabel}</div>
                <div className="text-gray-400 font-mono text-[11px]">Source: {selectedItem.fwSourceFile}:{selectedItem.fwLineNumber}</div>
              </div>

              <div className="p-3 bg-bg-elevated border border-border rounded space-y-2">
                <div className="text-[10px] text-gray-400 uppercase">Validation Status</div>
                {selectedItem.status === 'conflict' ? (
                  <div className="text-status-critical flex items-center space-x-2 font-bold">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Hardware and firmware conflict detected</span>
                  </div>
                ) : (
                  <div className="text-status-success flex items-center space-x-2 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Configuration matches hardware requirement</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-end space-x-2">
              {onOpenMCU && (
                <button
                  onClick={() => {
                    const p = selectedItem.pin;
                    setSelectedRowPin(null);
                    onOpenMCU(p);
                  }}
                  className="px-3.5 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 rounded border border-border font-medium text-xs transition flex items-center space-x-1"
                >
                  <Cpu className="w-3.5 h-3.5 text-tech-blue" />
                  <span>View on MCU</span>
                </button>
              )}

              {onOpenInEditor && (
                <button
                  onClick={() => {
                    const f = selectedItem.fwSourceFile;
                    const l = selectedItem.fwLineNumber;
                    setSelectedRowPin(null);
                    onOpenInEditor(f, l);
                  }}
                  className="px-4 py-1.5 bg-tech-blue hover:bg-blue-600 text-white rounded font-semibold text-xs transition flex items-center space-x-1"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Open in code</span>
                </button>
              )}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

    </div>
  );
};
