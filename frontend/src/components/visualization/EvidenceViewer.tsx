import React, { useState } from 'react';
import { X, FileText, Code2, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';
import { Finding } from '../../types';
import { ModalPortal } from '../ui/ModalPortal';

interface EvidenceViewerProps {
  finding: Finding | null;
  onClose: () => void;
  onOpenAIModal: (finding: Finding) => void;
  onOpenInEditor?: (filename: string, line: number) => void;
}

export const EvidenceViewer: React.FC<EvidenceViewerProps> = ({
  finding,
  onClose,
  onOpenAIModal,
  onOpenInEditor
}) => {
  const [showTechDetails, setShowTechDetails] = useState<boolean>(true);

  if (!finding) return null;

  const hwEvidence = finding.evidence.filter(e => e.type === 'hardware');
  const fwEvidence = finding.evidence.filter(e => e.type === 'firmware');

  return (
    <ModalPortal onClose={onClose}>
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-bg-surface border border-border rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans text-xs">
        {/* Drawer Header */}
        <div className="p-4 bg-bg-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-mono font-bold text-sm text-white px-2.5 py-1 bg-bg-surface border border-border rounded">
              {finding.resource}
            </span>
            <div>
              <h3 className="text-base font-bold text-white">{finding.title}</h3>
              <div className="text-gray-400 text-xs mt-0.5">Resource Details & Compliance Evidence</div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-border rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* What is wrong? */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-1.5">
            <span className="text-xs font-bold text-white">What is wrong?</span>
            <p className="text-gray-300 leading-relaxed text-xs">{finding.reason}</p>
          </div>

          {/* What you can do */}
          <div className="p-4 bg-bg-elevated border border-border rounded space-y-1.5">
            <span className="text-xs font-bold text-tech-blue">What you can do</span>
            <p className="text-gray-300 leading-relaxed text-xs">{finding.recommendation}</p>
          </div>

          {/* Expandable Technical Details Section */}
          <div className="border border-border rounded overflow-hidden">
            <button
              onClick={() => setShowTechDetails(!showTechDetails)}
              className="w-full p-3 bg-bg-elevated hover:bg-border/60 flex items-center justify-between text-xs font-semibold text-gray-200 transition"
            >
              <span>Technical details</span>
              {showTechDetails ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>

            {showTechDetails && (
              <div className="p-4 bg-bg-surface space-y-3 border-t border-border font-mono text-xs">
                <div className="grid grid-cols-2 gap-3 text-gray-300">
                  <div>Target MCU: <strong className="text-white">STM32F446RE</strong></div>
                  <div>Resource Pin: <strong className="text-white">{finding.resource}</strong></div>
                  <div>Hardware source: <span className="text-tech-blue">{hwEvidence[0]?.source || 'hardware_map_conflict.csv'}</span></div>
                  <div>Firmware source: <span className="text-tech-blue">{fwEvidence[0]?.source || 'firmware_conflict.c'}</span></div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/60">
                  <div className="p-2.5 bg-bg-elevated rounded border border-border space-y-1">
                    <div className="text-[10px] text-gray-400 uppercase">Hardware Signal</div>
                    <div className="text-white font-semibold text-xs">{finding.hardwareAssignment}</div>
                  </div>
                  <div className="p-2.5 bg-bg-elevated rounded border border-border space-y-1">
                    <div className="text-[10px] text-gray-400 uppercase">Firmware Init</div>
                    <div className="text-white font-semibold text-xs">{finding.firmwareAssignment}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Why FirmWhere Found This (Source Evidence) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-200">
              Why FirmWhere found this (Source code evidence)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
              {/* Hardware Evidence */}
              <div className="space-y-1">
                <span className="text-[11px] text-gray-400 flex items-center gap-1 font-sans">
                  <FileText className="w-3.5 h-3.5 text-tech-blue" /> Hardware File Evidence
                </span>
                {hwEvidence.map((e, idx) => (
                  <div key={idx} className="p-2.5 bg-bg-elevated border border-border rounded space-y-1 text-xs">
                    <div className="text-[10px] text-tech-blue font-bold">{e.source}</div>
                    <pre className="text-white bg-black/40 p-2 rounded text-[11px] overflow-x-auto border border-border/50">
                      {e.content}
                    </pre>
                  </div>
                ))}
              </div>

              {/* Firmware Evidence */}
              <div className="space-y-1">
                <span className="text-[11px] text-gray-400 flex items-center gap-1 font-sans">
                  <Code2 className="w-3.5 h-3.5 text-tech-blue" /> Firmware C Source Code
                </span>
                {fwEvidence.map((e, idx) => (
                  <div key={idx} className="p-2.5 bg-bg-elevated border border-border rounded space-y-1 text-xs">
                    <div className="text-[10px] text-tech-blue font-bold">{e.source}</div>
                    <pre className="text-white bg-black/40 p-2 rounded text-[11px] overflow-x-auto border border-border/50">
                      {e.content}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Code Fix Diff */}
          {finding.codeSnippet && (
            <div className="space-y-1.5 font-mono">
              <h4 className="text-xs font-bold text-gray-200 font-sans">
                Suggested Firmware Code Diff ({finding.codeSnippet.file})
              </h4>
              <div className="p-3 bg-black/60 border border-border rounded space-y-2 text-xs">
                <pre className="text-status-critical bg-status-critical/10 p-2 rounded text-[11px] overflow-x-auto border border-status-critical/30">
                  - {finding.codeSnippet.currentCode}
                </pre>
                <pre className="text-status-success bg-status-success/10 p-2 rounded text-[11px] overflow-x-auto border border-status-success/30">
                  + {finding.codeSnippet.suggestedFix}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-bg-elevated border-t border-border flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-gray-300 hover:text-white bg-bg-surface border border-border rounded transition"
          >
            Close
          </button>

          <div className="flex items-center space-x-2">
            {onOpenInEditor && fwEvidence.length > 0 && (
              <button
                onClick={() => {
                  onClose();
                  const ev = fwEvidence[0];
                  const fname = ev.source.split(':')[0];
                  onOpenInEditor(fname, ev.line);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-tech-blue hover:bg-blue-600 rounded transition flex items-center space-x-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Open in code</span>
              </button>
            )}

            <button
              onClick={() => {
                onClose();
                onOpenAIModal(finding);
              }}
              className="px-4 py-1.5 text-xs font-semibold text-tech-blue hover:text-white bg-tech-blue/20 hover:bg-tech-blue/30 border border-tech-blue/30 rounded transition"
            >
              Explain with AI
            </button>
          </div>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
};
