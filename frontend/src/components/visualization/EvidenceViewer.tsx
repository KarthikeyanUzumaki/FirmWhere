import React from 'react';
import { X, FileText, Code2, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Finding } from '../../types';

interface EvidenceViewerProps {
  finding: Finding | null;
  onClose: () => void;
  onOpenAIModal: (finding: Finding) => void;
}

export const EvidenceViewer: React.FC<EvidenceViewerProps> = ({
  finding,
  onClose,
  onOpenAIModal
}) => {
  if (!finding) return null;

  const hwEvidence = finding.evidence.filter(e => e.type === 'hardware');
  const fwEvidence = finding.evidence.filter(e => e.type === 'firmware');

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-bg-surface border border-border rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-mono">
        {/* Modal Header */}
        <div className="p-4 bg-bg-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded ${
              finding.severity === 'critical' ? 'bg-status-critical/20 text-status-critical border border-status-critical/40' : 'bg-status-warning/20 text-status-warning'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2 text-xs">
                <span className="uppercase font-bold tracking-wider text-status-critical px-2 py-0.5 bg-status-critical/10 rounded border border-status-critical/30">
                  {finding.severity}
                </span>
                <span className="uppercase text-tech-cyan px-2 py-0.5 bg-tech-blue/20 rounded border border-tech-blue/30">
                  {finding.confidence} Confidence
                </span>
                <span className="text-gray-400">Resource: {finding.resource}</span>
              </div>
              <h3 className="text-base font-bold text-white mt-1">{finding.title}</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-border/60 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* Side-by-Side Assignment Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
              <div className="text-[10px] text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-tech-accent" />
                Hardware Map Expectation
              </div>
              <div className="text-sm font-bold text-white">{finding.hardwareAssignment}</div>
              <div className="text-gray-400 text-[11px]">
                Derived from physical schematic signal assignments.
              </div>
            </div>

            <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
              <div className="text-[10px] text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-tech-cyan" />
                STM32 HAL Firmware Initialization
              </div>
              <div className="text-sm font-bold text-white">{finding.firmwareAssignment}</div>
              <div className="text-gray-400 text-[11px]">
                Extracted from C HAL initialization code.
              </div>
            </div>
          </div>

          {/* Root Cause & Recommendation */}
          <div className="p-4 bg-bg-card border border-border rounded space-y-3">
            <div>
              <span className="text-gray-400 text-[10px] uppercase tracking-wider font-semibold">Root Cause Explanation</span>
              <p className="text-gray-200 text-xs mt-1 leading-relaxed">{finding.reason}</p>
            </div>
            <div className="border-t border-border pt-2">
              <span className="text-tech-cyan text-[10px] uppercase tracking-wider font-semibold">Deterministic Recommendation</span>
              <p className="text-gray-200 text-xs mt-1 leading-relaxed">{finding.recommendation}</p>
            </div>
          </div>

          {/* Source Evidence Blocks */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
              Exact Source Evidence Lines ({finding.evidence.length} Artifacts)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hardware Evidence */}
              <div className="space-y-2">
                <span className="text-[11px] text-gray-400 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-tech-accent" /> Hardware Evidence:
                </span>
                {hwEvidence.length > 0 ? (
                  hwEvidence.map((e, idx) => (
                    <div key={idx} className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className="text-tech-accent font-bold">{e.source}</span>
                        <span>Line #{e.line}</span>
                      </div>
                      <pre className="text-white bg-black/40 p-2 rounded text-[11px] overflow-x-auto border border-border/50">
                        {e.content}
                      </pre>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-bg-elevated/40 border border-border/40 rounded text-gray-500 text-[11px]">
                    No hardware map line attached.
                  </div>
                )}
              </div>

              {/* Firmware Evidence */}
              <div className="space-y-2">
                <span className="text-[11px] text-gray-400 flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-tech-cyan" /> Firmware Source Code Evidence:
                </span>
                {fwEvidence.length > 0 ? (
                  fwEvidence.map((e, idx) => (
                    <div key={idx} className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className="text-tech-cyan font-bold">{e.source}</span>
                        <span>Line #{e.line}</span>
                      </div>
                      <pre className="text-white bg-black/40 p-2 rounded text-[11px] overflow-x-auto border border-border/50">
                        {e.content}
                      </pre>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-bg-elevated/40 border border-border/40 rounded text-gray-500 text-[11px]">
                    No firmware source line attached.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Optional Code Fix Snippet */}
          {finding.codeSnippet && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                HAL Firmware Suggested Code Diff ({finding.codeSnippet.file})
              </h4>
              <div className="p-3 bg-black/60 border border-border rounded space-y-2">
                <div className="text-[10px] text-gray-400 flex justify-between">
                  <span>Current Code Lines {finding.codeSnippet.lineStart}-{finding.codeSnippet.lineEnd}</span>
                  <span className="text-status-success">Suggested Compliance Diff</span>
                </div>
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

        {/* Modal Footer */}
        <div className="p-4 bg-bg-elevated border-t border-border flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-gray-300 hover:text-white bg-bg-surface hover:bg-border/60 border border-border rounded transition"
          >
            Close Inspector
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenAIModal(finding);
            }}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-tech-blue hover:bg-blue-600 border border-blue-500 rounded flex items-center space-x-1.5 shadow-sm transition"
          >
            <span>Explain with AI Layer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
