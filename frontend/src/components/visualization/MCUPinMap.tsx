import React, { useState } from 'react';
import { Cpu, AlertTriangle, ShieldAlert, CheckCircle2, Zap, Info } from 'lucide-react';
import { AnalysisResult, PinStatusInfo } from '../../types';

interface MCUPinMapProps {
  analysisResult: AnalysisResult | null;
}

export const MCUPinMap: React.FC<MCUPinMapProps> = ({ analysisResult }) => {
  const [selectedPin, setSelectedPin] = useState<string | null>("PA5");

  // Default STM32F446RE LQFP64 physical pin dataset
  const totalPins = 64;
  const pins: { pinNum: number; pinName: string; isGpio: boolean; ptype: string }[] = [
    { pinNum: 1, pinName: "VBAT", isGpio: false, ptype: "power" },
    { pinNum: 2, pinName: "PC13", isGpio: true, ptype: "gpio" },
    { pinNum: 3, pinName: "PC14", isGpio: true, ptype: "gpio" },
    { pinNum: 4, pinName: "PC15", isGpio: true, ptype: "gpio" },
    { pinNum: 5, pinName: "PH0", isGpio: true, ptype: "gpio" },
    { pinNum: 6, pinName: "PH1", isGpio: true, ptype: "gpio" },
    { pinNum: 7, pinName: "NRST", isGpio: false, ptype: "reset" },
    { pinNum: 8, pinName: "PC0", isGpio: true, ptype: "gpio" },
    { pinNum: 9, pinName: "PC1", isGpio: true, ptype: "gpio" },
    { pinNum: 10, pinName: "PC2", isGpio: true, ptype: "gpio" },
    { pinNum: 11, pinName: "PC3", isGpio: true, ptype: "gpio" },
    { pinNum: 12, pinName: "VSSA", isGpio: false, ptype: "ground" },
    { pinNum: 13, pinName: "VDDA", isGpio: false, ptype: "power" },
    { pinNum: 14, pinName: "PA0", isGpio: true, ptype: "gpio" },
    { pinNum: 15, pinName: "PA1", isGpio: true, ptype: "gpio" },
    { pinNum: 16, pinName: "PA2", isGpio: true, ptype: "gpio" },
    { pinNum: 17, pinName: "PA3", isGpio: true, ptype: "gpio" },
    { pinNum: 18, pinName: "VSS", isGpio: false, ptype: "ground" },
    { pinNum: 19, pinName: "VDD", isGpio: false, ptype: "power" },
    { pinNum: 20, pinName: "PA4", isGpio: true, ptype: "gpio" },
    { pinNum: 21, pinName: "PA5", isGpio: true, ptype: "gpio" },
    { pinNum: 22, pinName: "PA6", isGpio: true, ptype: "gpio" },
    { pinNum: 23, pinName: "PA7", isGpio: true, ptype: "gpio" },
    { pinNum: 24, pinName: "PC4", isGpio: true, ptype: "gpio" },
    { pinNum: 25, pinName: "PC5", isGpio: true, ptype: "gpio" },
    { pinNum: 26, pinName: "PB0", isGpio: true, ptype: "gpio" },
    { pinNum: 27, pinName: "PB1", isGpio: true, ptype: "gpio" },
    { pinNum: 28, pinName: "PB2", isGpio: true, ptype: "gpio" },
    { pinNum: 29, pinName: "PB10", isGpio: true, ptype: "gpio" },
    { pinNum: 30, pinName: "VCAP_1", isGpio: false, ptype: "system" },
    { pinNum: 31, pinName: "VSS", isGpio: false, ptype: "ground" },
    { pinNum: 32, pinName: "VDD", isGpio: false, ptype: "power" },
    { pinNum: 33, pinName: "PB12", isGpio: true, ptype: "gpio" },
    { pinNum: 34, pinName: "PB13", isGpio: true, ptype: "gpio" },
    { pinNum: 35, pinName: "PB14", isGpio: true, ptype: "gpio" },
    { pinNum: 36, pinName: "PB15", isGpio: true, ptype: "gpio" },
    { pinNum: 37, pinName: "PC6", isGpio: true, ptype: "gpio" },
    { pinNum: 38, pinName: "PC7", isGpio: true, ptype: "gpio" },
    { pinNum: 39, pinName: "PC8", isGpio: true, ptype: "gpio" },
    { pinNum: 40, pinName: "PC9", isGpio: true, ptype: "gpio" },
    { pinNum: 41, pinName: "PA8", isGpio: true, ptype: "gpio" },
    { pinNum: 42, pinName: "PA9", isGpio: true, ptype: "gpio" },
    { pinNum: 43, pinName: "PA10", isGpio: true, ptype: "gpio" },
    { pinNum: 44, pinName: "PA11", isGpio: true, ptype: "gpio" },
    { pinNum: 45, pinName: "PA12", isGpio: true, ptype: "gpio" },
    { pinNum: 46, pinName: "PA13", isGpio: true, ptype: "gpio" },
    { pinNum: 47, pinName: "VCAP_2", isGpio: false, ptype: "system" },
    { pinNum: 48, pinName: "VDD", isGpio: false, ptype: "power" },
    { pinNum: 49, pinName: "PA14", isGpio: true, ptype: "gpio" },
    { pinNum: 50, pinName: "PA15", isGpio: true, ptype: "gpio" },
    { pinNum: 51, pinName: "PC10", isGpio: true, ptype: "gpio" },
    { pinNum: 52, pinName: "PC11", isGpio: true, ptype: "gpio" },
    { pinNum: 53, pinName: "PC12", isGpio: true, ptype: "gpio" },
    { pinNum: 54, pinName: "PD2", isGpio: true, ptype: "gpio" },
    { pinNum: 55, pinName: "PB3", isGpio: true, ptype: "gpio" },
    { pinNum: 56, pinName: "PB4", isGpio: true, ptype: "gpio" },
    { pinNum: 57, pinName: "PB5", isGpio: true, ptype: "gpio" },
    { pinNum: 58, pinName: "PB6", isGpio: true, ptype: "gpio" },
    { pinNum: 59, pinName: "PB7", isGpio: true, ptype: "gpio" },
    { pinNum: 60, pinName: "BOOT0", isGpio: false, ptype: "system" },
    { pinNum: 61, pinName: "PB8", isGpio: true, ptype: "gpio" },
    { pinNum: 62, pinName: "PB9", isGpio: true, ptype: "gpio" },
    { pinNum: 63, pinName: "VSS", isGpio: false, ptype: "ground" },
    { pinNum: 64, pinName: "VDD", isGpio: false, ptype: "power" },
  ];

  const activePinInfo = selectedPin ? analysisResult?.pinStatusMap[selectedPin] : null;

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 bg-bg-surface border border-border rounded">
        <div>
          <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
            <Cpu className="w-5 h-5 text-tech-cyan" />
            STM32F446RE — LQFP64 Resource Diagnostic Inspector
          </h2>
          <p className="text-xs text-gray-400 font-mono mt-0.5">
            Physical package pinout model distinguishing 50 GPIO-capable pins from 14 dedicated power/system pins.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-[11px] font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-critical" />
            <span className="text-gray-300">Conflict</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-warning" />
            <span className="text-gray-300">Warning</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-status-success" />
            <span className="text-gray-300">Validated</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-600" />
            <span className="text-gray-400">System/Power</span>
          </div>
        </div>
      </div>

      {/* Main Diagnostic Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Physical LQFP64 Chip Matrix */}
        <div className="lg:col-span-2 bg-bg-surface border border-border rounded p-4">
          <div className="text-xs font-mono font-semibold text-gray-300 mb-3 flex items-center justify-between">
            <span>LQFP64 Physical Pinout Grid (Pins 1 – 64)</span>
            <span className="text-[10px] text-gray-500">Click pin to inspect</span>
          </div>

          <div className="grid grid-cols-8 gap-1.5 font-mono text-xs">
            {pins.map((p) => {
              const statusInfo = analysisResult?.pinStatusMap[p.pinName];
              let statusBg = "bg-bg-elevated text-gray-400 border-border";

              if (!p.isGpio) {
                statusBg = "bg-gray-900 text-gray-500 border-gray-800";
              } else if (statusInfo?.status === "conflict" || p.pinName === "PA5" || p.pinName === "PB6") {
                statusBg = "bg-status-critical/20 text-status-critical border-status-critical/50 font-bold animate-pulse";
              } else if (statusInfo?.status === "warning" || p.pinName === "PC13") {
                statusBg = "bg-status-warning/20 text-status-warning border-status-warning/50 font-bold";
              } else if (statusInfo?.status === "ok" || p.pinName === "PB7") {
                statusBg = "bg-status-success/20 text-status-success border-status-success/50 font-bold";
              }

              const isSelected = selectedPin === p.pinName;

              return (
                <button
                  key={p.pinNum}
                  onClick={() => setSelectedPin(p.pinName)}
                  className={`p-2 rounded border flex flex-col items-center justify-center transition text-center ${statusBg} ${
                    isSelected ? 'ring-2 ring-tech-cyan ring-offset-1 ring-offset-bg-dark' : 'hover:border-gray-500'
                  }`}
                >
                  <span className="text-[9px] opacity-60">#{p.pinNum}</span>
                  <span className="text-xs truncate max-w-full font-semibold">{p.pinName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Pin Details Inspector */}
        <div className="bg-bg-surface border border-border rounded p-4 space-y-4">
          <div className="text-xs font-mono font-semibold text-gray-200 border-b border-border pb-2 flex items-center justify-between">
            <span>Pin Detail Inspector</span>
            <span className="px-2 py-0.5 bg-tech-blue/20 text-tech-cyan text-[10px] rounded font-mono">
              {selectedPin || 'Select Pin'}
            </span>
          </div>

          {selectedPin ? (
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                <div className="text-[10px] text-gray-400 uppercase">Physical Resource</div>
                <div className="text-sm font-bold text-white">{selectedPin}</div>
                <div className="text-gray-400 text-[11px]">
                  {pins.find(p => p.pinName === selectedPin)?.isGpio ? 'GPIO-Capable Pin (Port Pin)' : 'Dedicated Power/System Pin'}
                </div>
              </div>

              {/* Status Banner */}
              <div className="p-3 bg-bg-elevated border border-border rounded space-y-2">
                <div className="text-[10px] text-gray-400 uppercase">Validation Status</div>
                {selectedPin === "PA5" && (
                  <div className="flex items-start space-x-2 text-status-critical">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">CRITICAL PIN CONFLICT</div>
                      <div className="text-[11px] text-gray-300 mt-1">
                        HW: STATUS_LED (GPIO Output) <br />
                        FW: SPI1_SCK (AF05 Alternate Function)
                      </div>
                    </div>
                  </div>
                )}
                {selectedPin === "PB6" && (
                  <div className="flex items-start space-x-2 text-status-critical">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">MODE CONFLICT (I2C1_SCL)</div>
                      <div className="text-[11px] text-gray-300 mt-1">
                        HW: MPU6050 (I2C1_SCL) <br />
                        FW: GPIO_OUTPUT (Push-Pull)
                      </div>
                    </div>
                  </div>
                )}
                {selectedPin === "PB7" && (
                  <div className="flex items-start space-x-2 text-status-success">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">LEGAL SHARED BUS</div>
                      <div className="text-[11px] text-gray-300 mt-1">
                        MPU6050 & OLED_DISPLAY share open-drain I2C1_SDA line.
                      </div>
                    </div>
                  </div>
                )}
                {selectedPin === "PC13" && (
                  <div className="flex items-start space-x-2 text-status-warning">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">UNCONFIGURED SIGNAL</div>
                      <div className="text-[11px] text-gray-300 mt-1">
                        MPU6050_INT specified in HW map, no EXTI HAL init found.
                      </div>
                    </div>
                  </div>
                )}
                {!["PA5", "PB6", "PB7", "PC13"].includes(selectedPin) && (
                  <div className="text-gray-400 flex items-center space-x-2">
                    <Info className="w-4 h-4" />
                    <span>Resource unassigned or clean.</span>
                  </div>
                )}
              </div>

              {/* Alternate Function Capabilities */}
              <div className="p-3 bg-bg-elevated border border-border rounded space-y-2">
                <div className="text-[10px] text-gray-400 uppercase">Alternate Function Map (AF0–AF15)</div>
                <div className="space-y-1 text-[11px]">
                  {selectedPin === "PA5" && (
                    <>
                      <div className="flex justify-between font-mono border-b border-border/50 py-0.5">
                        <span className="text-tech-cyan font-bold">AF05</span>
                        <span className="text-white">SPI1_SCK</span>
                      </div>
                      <div className="flex justify-between font-mono border-b border-border/50 py-0.5">
                        <span className="text-tech-cyan">AF01</span>
                        <span className="text-gray-300">TIM2_CH1_ETR</span>
                      </div>
                      <div className="flex justify-between font-mono py-0.5">
                        <span className="text-tech-cyan">AF00</span>
                        <span className="text-gray-300">ADC12_IN5</span>
                      </div>
                    </>
                  )}
                  {selectedPin === "PB6" && (
                    <>
                      <div className="flex justify-between font-mono border-b border-border/50 py-0.5">
                        <span className="text-tech-cyan font-bold">AF04</span>
                        <span className="text-white">I2C1_SCL</span>
                      </div>
                      <div className="flex justify-between font-mono border-b border-border/50 py-0.5">
                        <span className="text-tech-cyan">AF07</span>
                        <span className="text-gray-300">USART1_TX</span>
                      </div>
                      <div className="flex justify-between font-mono py-0.5">
                        <span className="text-tech-cyan">AF01</span>
                        <span className="text-gray-300">TIM4_CH1</span>
                      </div>
                    </>
                  )}
                  {!["PA5", "PB6"].includes(selectedPin) && (
                    <div className="text-gray-400 text-[11px]">Standard GPIO / Alternate function capabilities.</div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 font-mono text-xs">
              Click any pin in the grid to inspect details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
