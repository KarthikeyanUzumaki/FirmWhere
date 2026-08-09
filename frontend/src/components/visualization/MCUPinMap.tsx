import React, { useState } from 'react';
import { Cpu, ShieldAlert, CheckCircle2, Info } from 'lucide-react';
import { AnalysisResult, PinStatusInfo } from '../../types';

interface MCUPinMapProps {
  analysisResult: AnalysisResult | null;
}

const LQFP64_PINS: { pinNum: number; pinName: string; isGpio: boolean; ptype: string }[] = [
  { pinNum: 1,  pinName: "VBAT",   isGpio: false, ptype: "power"  },
  { pinNum: 2,  pinName: "PC13",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 3,  pinName: "PC14",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 4,  pinName: "PC15",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 5,  pinName: "PH0",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 6,  pinName: "PH1",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 7,  pinName: "NRST",   isGpio: false, ptype: "reset"  },
  { pinNum: 8,  pinName: "PC0",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 9,  pinName: "PC1",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 10, pinName: "PC2",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 11, pinName: "PC3",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 12, pinName: "VSSA",   isGpio: false, ptype: "ground" },
  { pinNum: 13, pinName: "VDDA",   isGpio: false, ptype: "power"  },
  { pinNum: 14, pinName: "PA0",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 15, pinName: "PA1",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 16, pinName: "PA2",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 17, pinName: "PA3",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 18, pinName: "VSS",    isGpio: false, ptype: "ground" },
  { pinNum: 19, pinName: "VDD",    isGpio: false, ptype: "power"  },
  { pinNum: 20, pinName: "PA4",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 21, pinName: "PA5",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 22, pinName: "PA6",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 23, pinName: "PA7",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 24, pinName: "PC4",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 25, pinName: "PC5",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 26, pinName: "PB0",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 27, pinName: "PB1",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 28, pinName: "PB2",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 29, pinName: "PB10",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 30, pinName: "VCAP_1", isGpio: false, ptype: "system" },
  { pinNum: 31, pinName: "VSS",    isGpio: false, ptype: "ground" },
  { pinNum: 32, pinName: "VDD",    isGpio: false, ptype: "power"  },
  { pinNum: 33, pinName: "PB12",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 34, pinName: "PB13",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 35, pinName: "PB14",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 36, pinName: "PB15",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 37, pinName: "PC6",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 38, pinName: "PC7",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 39, pinName: "PC8",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 40, pinName: "PC9",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 41, pinName: "PA8",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 42, pinName: "PA9",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 43, pinName: "PA10",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 44, pinName: "PA11",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 45, pinName: "PA12",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 46, pinName: "PA13",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 47, pinName: "VCAP_2", isGpio: false, ptype: "system" },
  { pinNum: 48, pinName: "VDD",    isGpio: false, ptype: "power"  },
  { pinNum: 49, pinName: "PA14",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 50, pinName: "PA15",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 51, pinName: "PC10",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 52, pinName: "PC11",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 53, pinName: "PC12",   isGpio: true,  ptype: "gpio"   },
  { pinNum: 54, pinName: "PD2",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 55, pinName: "PB3",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 56, pinName: "PB4",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 57, pinName: "PB5",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 58, pinName: "PB6",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 59, pinName: "PB7",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 60, pinName: "BOOT0",  isGpio: false, ptype: "system" },
  { pinNum: 61, pinName: "PB8",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 62, pinName: "PB9",    isGpio: true,  ptype: "gpio"   },
  { pinNum: 63, pinName: "VSS",    isGpio: false, ptype: "ground" },
  { pinNum: 64, pinName: "VDD",    isGpio: false, ptype: "power"  },
];

export const MCUPinMap: React.FC<MCUPinMapProps> = ({ analysisResult }) => {
  const [selectedPinName, setSelectedPinName] = useState<string>("PA5");

  // Consume backend pinStatusMap — this is the single source of truth
  const pinStatusMap = analysisResult?.pinStatusMap ?? {};

  // Look up status for a pin name from the backend result
  const getPinStatus = (pinName: string): PinStatusInfo | null => {
    return pinStatusMap[pinName] ?? null;
  };

  // Derive grid cell CSS based on backend status
  const getPinCellClasses = (pinName: string, isGpio: boolean): string => {
    if (!isGpio) {
      return "bg-gray-900 text-gray-500 border-gray-800 cursor-default";
    }
    const info = getPinStatus(pinName);
    if (!info) return "bg-bg-elevated text-gray-400 border-border hover:border-gray-500 cursor-pointer";

    if (info.status === "conflict")   return "bg-status-critical/20 text-status-critical border-status-critical/40 font-bold cursor-pointer";
    if (info.status === "warning")    return "bg-status-warning/20 text-status-warning border-status-warning/40 font-bold cursor-pointer";
    if (info.status === "ok")         return "bg-status-success/20 text-status-success border-status-success/40 font-bold cursor-pointer";
    if (info.status === "system")     return "bg-gray-900 text-gray-500 border-gray-800 cursor-default";
    return "bg-bg-elevated text-gray-400 border-border hover:border-gray-500 cursor-pointer";
  };

  const selectedInfo = getPinStatus(selectedPinName);

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-4 font-sans text-xs">
      {/* Banner */}
      <div className="p-4 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-tech-blue" />
            STM32F446RE Pinout Inspector
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Physical 64-pin package layout. Status is sourced from the deterministic validation engine.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-3 text-xs shrink-0">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-critical" />
            <span className="text-gray-300">Needs attention</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-warning" />
            <span className="text-gray-300">Check this</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-success" />
            <span className="text-gray-300">Looks good</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-600" />
            <span className="text-gray-400">System / Power</span>
          </div>
        </div>
      </div>

      {/* Pin Grid + Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chip Pin Grid */}
        <div className="lg:col-span-2 bg-bg-surface border border-border rounded-lg p-4 space-y-3">
          <div className="text-xs font-semibold text-gray-300 flex justify-between">
            <span>LQFP64 Physical Pins (1–64)</span>
            <span className="text-gray-500">Click a pin to inspect</span>
          </div>

          <div className="grid grid-cols-8 gap-1.5 font-mono text-xs">
            {LQFP64_PINS.map((p) => {
              const isSelected = selectedPinName === p.pinName && p.isGpio;
              return (
                <button
                  key={`${p.pinNum}-${p.pinName}`}
                  onClick={() => p.isGpio && setSelectedPinName(p.pinName)}
                  className={`p-2 rounded border flex flex-col items-center justify-center transition-all duration-200 ${
                    p.isGpio ? 'hover:scale-115 hover:z-20 hover:shadow-lg hover:shadow-tech-blue/30 cursor-pointer' : 'cursor-default opacity-60'
                  } ${getPinCellClasses(p.pinName, p.isGpio)} ${
                    isSelected ? 'ring-2 ring-tech-blue ring-offset-1 ring-offset-bg-dark scale-105 shadow-md' : ''
                  }`}
                >
                  <span className="text-[9px] opacity-50 leading-none">#{p.pinNum}</span>
                  <span className="text-[10px] font-bold truncate leading-tight mt-0.5">{p.pinName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Pin Details Panel */}
        <div className="bg-bg-surface border border-border rounded-lg p-4 space-y-4">
          <div className="text-xs font-semibold text-gray-200 border-b border-border pb-2 flex items-center justify-between">
            <span>Pin Details</span>
            <span className="font-mono px-2 py-0.5 bg-tech-blue/20 text-tech-blue text-xs rounded">
              {selectedPinName || '—'}
            </span>
          </div>

          {selectedPinName ? (() => {
            const pinDef = LQFP64_PINS.find(p => p.pinName === selectedPinName);
            return (
              <div className="space-y-3 text-xs">
                {/* Resource */}
                <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                  <div className="text-[10px] text-gray-400 uppercase">Physical Resource</div>
                  <div className="text-sm font-bold font-mono text-white">{selectedPinName}</div>
                  <div className="text-gray-400">
                    {pinDef?.isGpio ? 'GPIO-Capable Port Pin' : 'Dedicated Power / System Pin'}
                  </div>
                </div>

                {/* Status from backend */}
                <div className="p-3 bg-bg-elevated border border-border rounded space-y-2.5">
                  <div className="text-[10px] text-gray-400 uppercase">Validation Status</div>

                  {selectedInfo?.status === 'conflict' && (
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2 text-status-critical">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span className="font-bold text-xs">Needs attention</span>
                      </div>
                      {selectedInfo.hardwareSignal && (
                        <div className="space-y-1">
                          <div className="text-[10px] text-gray-400">Hardware expects</div>
                          <div className="text-white font-medium">{selectedInfo.hardwareSignal}</div>
                        </div>
                      )}
                      {selectedInfo.firmwareSignal && (
                        <div className="space-y-1">
                          <div className="text-[10px] text-gray-400">Firmware configures</div>
                          <div className="text-white font-medium">{selectedInfo.firmwareSignal}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedInfo?.status === 'ok' && (
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2 text-status-success">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span className="font-bold text-xs">Configuration looks good</span>
                      </div>
                      {selectedInfo.hardwareSignal && (
                        <div className="space-y-1">
                          <div className="text-[10px] text-gray-400">Hardware</div>
                          <div className="text-gray-200">{selectedInfo.hardwareSignal}</div>
                        </div>
                      )}
                      {selectedInfo.firmwareSignal && (
                        <div className="space-y-1">
                          <div className="text-[10px] text-gray-400">Firmware</div>
                          <div className="text-gray-200">{selectedInfo.firmwareSignal}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedInfo?.status === 'warning' && (
                    <div className="flex items-start space-x-2 text-status-warning">
                      <Info className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="font-bold text-xs">Check this pin</span>
                    </div>
                  )}

                  {(!selectedInfo || selectedInfo.status === 'unassigned') && (
                    <div className="text-gray-400 flex items-center space-x-2">
                      <Info className="w-4 h-4 shrink-0" />
                      <span>No conflicts detected. Pin not assigned in this project.</span>
                    </div>
                  )}

                  {selectedInfo?.status === 'system' && (
                    <div className="text-gray-500 text-xs">
                      Dedicated system or power pin — not assignable to user signals.
                    </div>
                  )}
                </div>
              </div>
            );
          })() : (
            <div className="text-center py-8 text-gray-500 text-xs">
              Click any GPIO pin in the grid to inspect details.
            </div>
          )}
        </div>
      </div>

      {/* Note */}
      <p className="text-center text-[11px] text-gray-500">
        Pin status is derived from the deterministic FirmWhere validation engine. No frontend validation logic.
      </p>
    </div>
  );
};
