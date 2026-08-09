import React, { useEffect, useState } from 'react';
import { X, Sparkles, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { Finding, AIExplanationResponse } from '../../types';
import { ApiService } from '../../services/api';

interface AIExplanationModalProps {
  finding: Finding | null;
  onClose: () => void;
}

export const AIExplanationModal: React.FC<AIExplanationModalProps> = ({
  finding,
  onClose
}) => {
  const [explanation, setExplanation] = useState<AIExplanationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (finding) {
      setLoading(true);
      ApiService.getAIExplanation(finding.id)
        .then((res) => {
          setExplanation(res);
        })
        .finally(() => setLoading(false));
    }
  }, [finding]);

  if (!finding) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-bg-surface border border-border rounded-lg max-w-2xl w-full flex flex-col shadow-2xl overflow-hidden font-mono text-xs">
        {/* Modal Header */}
        <div className="p-4 bg-bg-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <div className="p-1.5 rounded bg-tech-blue/20 text-tech-cyan border border-tech-blue/40">
              <Sparkles className="w-4 h-4" />
            </div>
            <span>AI Explanation & Remediation Layer</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-border/60 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Finding Context Header */}
          <div className="p-3 bg-bg-elevated border border-border rounded flex items-center justify-between">
            <div>
              <div className="text-[10px] text-gray-400 uppercase">Target Resource</div>
              <div className="text-sm font-bold text-white">{finding.resource} — {finding.title}</div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-status-critical px-2 py-0.5 bg-status-critical/10 rounded border border-status-critical/30">
                {finding.severity} / {finding.confidence}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-gray-400">
              <RefreshCw className="w-6 h-6 animate-spin text-tech-cyan" />
              <span>Synthesizing technical explanation from validated evidence...</span>
            </div>
          ) : explanation ? (
            <div className="space-y-4">
              {/* Technical Explanation */}
              <div className="p-4 bg-bg-card border border-border rounded space-y-2">
                <span className="text-tech-cyan text-[10px] uppercase tracking-wider font-semibold">Technical Synthesis</span>
                <p className="text-gray-200 text-xs leading-relaxed">{explanation.technicalExplanation}</p>
              </div>

              {/* Hardware Impact */}
              <div className="p-4 bg-status-critical/10 border border-status-critical/30 rounded space-y-2 text-status-critical">
                <span className="text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Expected Hardware & Signal Impact
                </span>
                <p className="text-gray-200 text-xs leading-relaxed">{explanation.hardwareImpact}</p>
              </div>

              {/* Remediation Steps */}
              <div className="p-4 bg-bg-elevated border border-border rounded space-y-2">
                <span className="text-status-success text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Recommended Engineering Steps
                </span>
                <div className="space-y-1.5 text-gray-300">
                  {explanation.remediationSteps.map((step, idx) => (
                    <div key={idx} className="p-2 bg-bg-surface border border-border/50 rounded font-mono text-[11px]">
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              {/* Architecture Disclaimer */}
              <div className="p-3 bg-bg-surface border border-border/50 rounded text-[10px] text-gray-500 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-tech-cyan shrink-0" />
                <span>{explanation.disclaimer}</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-bg-elevated border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-white bg-tech-blue hover:bg-blue-600 rounded font-semibold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
