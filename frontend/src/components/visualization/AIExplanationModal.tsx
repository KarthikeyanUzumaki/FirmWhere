import React, { useEffect, useState } from 'react';
import { X, Sparkles, AlertCircle, CheckCircle2, RefreshCw, ShieldCheck, ChevronDown, ChevronUp, FileText, Code2 } from 'lucide-react';
import { Finding, AIExplanationResponse } from '../../types';
import { ApiService } from '../../services/api';
import { ModalPortal } from '../ui/ModalPortal';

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
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false);
  const [showEvidence, setShowEvidence] = useState<boolean>(false);

  useEffect(() => {
    if (finding) {
      setLoading(true);
      setExplanation(null);
      setShowTechDetails(false);
      setShowEvidence(false);
      ApiService.getAIExplanation(finding.id)
        .then((res) => setExplanation(res))
        .finally(() => setLoading(false));
    }
  }, [finding]);

  if (!finding) return null;

  // Partition evidence by type — sourced from the deterministic finding only
  const hwEvidence = finding.evidence.filter(e => e.type === 'hardware');
  const fwEvidence = finding.evidence.filter(e => e.type === 'firmware');

  // Extract firmware mode from evidence content if present
  const fwModeEvidence = fwEvidence.find(e => e.content.includes('GPIO_MODE'));
  const fwModeMatch = fwModeEvidence?.content.match(/GPIO_MODE_\w+/);
  const fwMode = fwModeMatch ? fwModeMatch[0] : null;

  return (
    <ModalPortal onClose={onClose}>
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-bg-surface border border-border rounded-lg max-w-2xl w-full flex flex-col shadow-2xl overflow-hidden font-sans">

        {/* Modal Header — unchanged */}
        <div className="p-4 bg-bg-elevated border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded bg-tech-blue/20 text-tech-blue border border-tech-blue/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Understand this problem</h2>
              <p className="text-[11px] text-gray-400 mt-0.5">Plain-language explanation from validated evidence</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-border/60 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Finding Context Row — unchanged */}
        <div className="px-5 pt-4 pb-0">
          <div className="p-3 bg-bg-elevated border border-border rounded flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2.5">
              <span className="font-mono font-bold text-white px-2 py-0.5 bg-bg-surface border border-border rounded text-xs">
                {finding.resource}
              </span>
              <span className="text-gray-300 font-medium">{finding.title}</span>
            </div>
            <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
              finding.severity === 'critical' ? 'bg-status-critical/15 text-status-critical border-status-critical/30' :
              finding.severity === 'warning'  ? 'bg-status-warning/15 text-status-warning border-status-warning/30' :
                                               'bg-status-success/15 text-status-success border-status-success/30'
            }`}>
              {finding.severity === 'critical' ? 'Problem' : finding.severity === 'warning' ? 'Check' : 'Passed'}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[72vh] text-xs">

          {loading ? (
            <div className="py-14 flex flex-col items-center justify-center space-y-3 text-gray-400">
              <RefreshCw className="w-6 h-6 animate-spin text-tech-blue" />
              <span className="text-xs">Building explanation from validated evidence...</span>
            </div>

          ) : explanation ? (
            <div className="space-y-4">

              {/* === AI-GENERATED SECTIONS === */}

              {/* What We Found */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold text-white uppercase tracking-wider">
                  What we found
                </h3>
                <div className="p-3.5 bg-bg-elevated border border-border rounded text-gray-200 leading-relaxed">
                  {explanation.whatWeFound}
                </div>
              </div>

              {/* Why It Matters */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold text-status-critical/90 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Why it matters
                </h3>
                <div className="p-3.5 bg-status-critical/8 border border-status-critical/20 rounded text-gray-200 leading-relaxed">
                  {explanation.whyItMatters}
                </div>
              </div>

              {/* What You Can Do */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold text-status-success/90 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  What you can do
                </h3>
                <div className="p-3.5 bg-bg-elevated border border-border rounded space-y-2">
                  {(explanation.whatYouCanDo ?? []).map((step, idx) => (
                    <div
                      key={idx}
                      className="text-gray-300 leading-relaxed border-b border-border/50 last:border-0 pb-2 last:pb-0"
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              {/* === DETERMINISTIC SECTIONS (from Finding, not AI) === */}

              {/* Technical Details — collapsible */}
              <div className="border border-border rounded overflow-hidden">
                <button
                  onClick={() => setShowTechDetails(v => !v)}
                  className="w-full px-3.5 py-2.5 bg-bg-elevated hover:bg-border/50 flex items-center justify-between text-xs font-semibold text-gray-300 transition"
                >
                  <span>Technical details</span>
                  {showTechDetails ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                </button>

                {showTechDetails && (
                  <div className="p-3.5 bg-bg-surface border-t border-border space-y-2.5">
                    {/* These values come ONLY from the deterministic Finding — not from the AI */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div className="space-y-0.5">
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider">MCU</div>
                        <div className="font-mono text-white font-medium">STM32F446RE</div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider">Resource</div>
                        <div className="font-mono text-white font-medium">{finding.resource}</div>
                      </div>
                      <div className="space-y-0.5 col-span-2">
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider">Hardware expects</div>
                        <div className="text-gray-200">{finding.hardwareAssignment}</div>
                      </div>
                      <div className="space-y-0.5 col-span-2">
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider">Firmware configures</div>
                        <div className="text-gray-200">{finding.firmwareAssignment}</div>
                      </div>
                      {fwMode && (
                        <div className="space-y-0.5 col-span-2">
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider">Firmware mode (from source)</div>
                          <div className="font-mono text-tech-blue">{fwMode}</div>
                        </div>
                      )}
                      <div className="space-y-0.5 col-span-2">
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider">Severity</div>
                        <div className={`font-semibold ${
                          finding.severity === 'critical' ? 'text-status-critical' :
                          finding.severity === 'warning'  ? 'text-status-warning' :
                                                           'text-status-success'
                        }`}>
                          {finding.severity.charAt(0).toUpperCase() + finding.severity.slice(1)}
                          {' · '}
                          <span className="text-gray-400 font-normal">{finding.confidence}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Why FirmWhere Found This — collapsible */}
              {finding.evidence.length > 0 && (
                <div className="border border-border rounded overflow-hidden">
                  <button
                    onClick={() => setShowEvidence(v => !v)}
                    className="w-full px-3.5 py-2.5 bg-bg-elevated hover:bg-border/50 flex items-center justify-between text-xs font-semibold text-gray-300 transition"
                  >
                    <span>Why FirmWhere found this</span>
                    {showEvidence ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {showEvidence && (
                    <div className="p-3.5 bg-bg-surface border-t border-border space-y-4">
                      {/* These lines come ONLY from the deterministic parser — not from the AI */}

                      {hwEvidence.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                            <FileText className="w-3 h-3 text-tech-blue" />
                            Hardware file evidence
                          </div>
                          {hwEvidence.map((ev, idx) => (
                            <div key={idx} className="space-y-1">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-mono text-tech-blue">{ev.source}</span>
                              </div>
                              <pre className="text-white bg-black/40 p-2.5 rounded text-[11px] overflow-x-auto border border-border/50 font-mono whitespace-pre-wrap break-all leading-relaxed">
                                {ev.content}
                              </pre>
                            </div>
                          ))}
                        </div>
                      )}

                      {fwEvidence.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Code2 className="w-3 h-3 text-tech-blue" />
                            Firmware source evidence
                          </div>
                          {fwEvidence.map((ev, idx) => (
                            <div key={idx} className="space-y-1">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-mono text-tech-blue">{ev.source}</span>
                              </div>
                              <pre className="text-white bg-black/40 p-2.5 rounded text-[11px] overflow-x-auto border border-border/50 font-mono whitespace-pre-wrap break-all leading-relaxed">
                                {ev.content}
                              </pre>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-3 bg-bg-surface border border-border/40 rounded text-[10px] text-gray-500 flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-tech-blue shrink-0 mt-0.5" />
                <span>{explanation.disclaimer}</span>
              </div>
            </div>

          ) : (
            <div className="py-10 text-center text-gray-500 text-xs">
              Could not load explanation. Please try again.
            </div>
          )}
        </div>

        {/* Modal Footer — unchanged */}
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
    </ModalPortal>
  );
};
