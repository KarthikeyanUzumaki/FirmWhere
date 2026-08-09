import React, { useState } from 'react';
import { 
  ShieldAlert, AlertTriangle, CheckCircle2, Search, 
  FileText, Sparkles, RefreshCw, Cpu
} from 'lucide-react';
import { AnalysisResult, Finding } from '../../types';
import { EvidenceViewer } from '../../components/visualization/EvidenceViewer';
import { AIExplanationModal } from '../../components/visualization/AIExplanationModal';

interface ResultsDashboardProps {
  analysisResult: AnalysisResult | null;
  onReanalyze: () => void;
  isAnalyzing: boolean;
  onOpenPinMap?: () => void;
  onOpenInEditor?: (filename: string, line: number) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  analysisResult,
  onReanalyze,
  isAnalyzing,
  onOpenPinMap,
  onOpenInEditor
}) => {
  const [selectedTab, setSelectedTab] = useState<string>('critical');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [activeEvidenceFinding, setActiveEvidenceFinding] = useState<Finding | null>(null);
  const [activeAIFinding, setActiveAIFinding] = useState<Finding | null>(null);

  if (!analysisResult) {
    return (
      <div className="p-12 text-center text-gray-400 space-y-3 font-sans">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-tech-blue" />
        <div className="text-sm font-medium text-gray-300">Running validation pass...</div>
        <button
          onClick={onReanalyze}
          className="px-4 py-2 bg-tech-blue text-white rounded text-xs font-medium"
        >
          Check Project
        </button>
      </div>
    );
  }

  const { summary, findings } = analysisResult;

  // Sort: critical → warning → passed
  const sortedFindings = [...findings].sort((a, b) => {
    const order = { critical: 0, warning: 1, passed: 2 };
    return (order[a.severity as keyof typeof order] ?? 3) - (order[b.severity as keyof typeof order] ?? 3);
  });

  // Filter findings
  const filteredFindings = sortedFindings.filter(f => {
    const matchesTab = selectedTab === 'all' || 
      (selectedTab === 'critical' && f.severity === 'critical') ||
      (selectedTab === 'warning' && f.severity === 'warning') ||
      (selectedTab === 'passed' && f.severity === 'passed');

    const matchesQuery = searchQuery === '' || 
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.hardwareAssignment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.firmwareAssignment.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4 font-sans">
      {/* Top Human Summary Header */}
      <div className="p-6 bg-bg-surface border border-border rounded-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {summary.criticalCount > 0 ? "Your project needs attention" : "All checks passed"}
            </h1>
            <p className="text-sm text-gray-300 mt-1">
              {summary.criticalCount > 0 
                ? `We found ${summary.criticalCount} ${summary.criticalCount === 1 ? 'problem' : 'problems'} that may affect how your project works.`
                : "Your hardware map and firmware configuration are consistent."}
            </p>
          </div>

          {onOpenPinMap && (
            <button
              onClick={onOpenPinMap}
              className="px-3.5 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white rounded border border-border text-xs font-medium flex items-center space-x-1.5 shrink-0 transition"
            >
              <Cpu className="w-4 h-4 text-tech-blue" />
              <span>View MCU Pinout</span>
            </button>
          )}
        </div>

        {/* Dynamic Summary Cards with Cool Hover Animations */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Problems (Critical) */}
          <div 
            onClick={() => setSelectedTab('critical')}
            className="p-4 bg-bg-elevated border border-status-critical/30 rounded flex items-center justify-between hover-glow-card cursor-pointer hover:border-status-critical/60 transition-all"
          >
            <div>
              <div className="text-xs text-gray-400 font-medium">Problems</div>
              <div className="text-xl font-bold text-status-critical mt-0.5">{summary.criticalCount}</div>
            </div>
            <ShieldAlert className="w-6 h-6 text-status-critical/80 transition-transform group-hover:scale-110" />
          </div>

          {/* Things to Check (Warning) */}
          <div 
            onClick={() => setSelectedTab('warning')}
            className="p-4 bg-bg-elevated border border-status-warning/30 rounded flex items-center justify-between hover-glow-card cursor-pointer hover:border-status-warning/60 transition-all"
          >
            <div>
              <div className="text-xs text-gray-400 font-medium">Things to Check</div>
              <div className="text-xl font-bold text-status-warning mt-0.5">{summary.warningCount}</div>
            </div>
            <AlertTriangle className="w-6 h-6 text-status-warning/80 transition-transform group-hover:scale-110" />
          </div>

          {/* Checks Passed */}
          <div 
            onClick={() => setSelectedTab('passed')}
            className="p-4 bg-bg-elevated border border-status-success/30 rounded flex items-center justify-between hover-glow-card cursor-pointer hover:border-status-success/60 transition-all"
          >
            <div>
              <div className="text-xs text-gray-400 font-medium">Checks Passed</div>
              <div className="text-xl font-bold text-status-success mt-0.5">{summary.passedCount}</div>
            </div>
            <CheckCircle2 className="w-6 h-6 text-status-success/80 transition-transform group-hover:scale-110" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="p-3 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-1">
          {[
            { id: 'critical', label: `Problems (${summary.criticalCount})` },
            { id: 'warning', label: `Warnings (${summary.warningCount})` },
            { id: 'passed', label: `Passed (${summary.passedCount})` },
            { id: 'all', label: `All (${findings.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`px-3 py-1.5 rounded font-medium transition ${
                selectedTab === tab.id
                  ? 'bg-tech-blue text-white font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-bg-elevated'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search pins or signals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-bg-elevated border border-border rounded text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tech-blue"
          />
        </div>
      </div>

      {/* Problem Cards */}
      <div className="space-y-4">
        {filteredFindings.length === 0 ? (
          <div className="p-8 text-center bg-bg-surface border border-border rounded text-gray-400 text-xs">
            No items match your filter.
          </div>
        ) : (
          filteredFindings.map((finding) => (
            <div
              key={finding.id}
              className={`p-5 bg-bg-surface border rounded-lg space-y-4 hover-glow-card transition-all ${
                finding.severity === 'critical' ? 'border-status-critical/40 hover:border-status-critical/70' :
                finding.severity === 'warning' ? 'border-status-warning/40 hover:border-status-warning/70' :
                'border-status-success/30 hover:border-status-success/60'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className="font-mono text-xs font-bold text-white px-2.5 py-1 bg-bg-elevated border border-border rounded">
                    {finding.resource}
                  </span>
                  <h3 className="text-sm font-semibold text-white">{finding.title}</h3>
                </div>

                <span className={`px-2.5 py-0.5 rounded text-[11px] font-medium uppercase tracking-wider ${
                  finding.severity === 'critical' ? 'bg-status-critical/15 text-status-critical border border-status-critical/30' :
                  finding.severity === 'warning' ? 'bg-status-warning/15 text-status-warning border border-status-warning/30' :
                  'bg-status-success/15 text-status-success border border-status-success/30'
                }`}>
                  {finding.severity === 'critical' ? 'Problem' : finding.severity === 'warning' ? 'Check' : 'Passed'}
                </span>
              </div>

              {/* Hardware vs Firmware Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                  <div className="text-[11px] text-gray-400 font-medium">Hardware Expectation</div>
                  <div className="font-semibold text-white">{finding.hardwareAssignment}</div>
                </div>

                <div className="p-3 bg-bg-elevated border border-border rounded space-y-1">
                  <div className="text-[11px] text-gray-400 font-medium">Firmware Configuration</div>
                  <div className="font-semibold text-white">{finding.firmwareAssignment}</div>
                </div>
              </div>

              {/* Human Explanation & Action Buttons */}
              <div className="p-3 bg-bg-card border border-border rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-gray-300 leading-relaxed">{finding.reason}</p>

                <div className="flex items-center space-x-2 shrink-0">
                  {onOpenInEditor && finding.evidence.some(e => e.type === 'firmware') && (
                    <button
                      onClick={() => {
                        const fwEv = finding.evidence.find(e => e.type === 'firmware');
                        if (fwEv) {
                          const fname = fwEv.source.split(':')[0];
                          onOpenInEditor(fname, fwEv.line);
                        }
                      }}
                      className="px-3 py-1.5 bg-tech-blue hover:bg-blue-600 text-white rounded font-medium transition flex items-center space-x-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Open in code</span>
                    </button>
                  )}

                  <button
                    onClick={() => setActiveEvidenceFinding(finding)}
                    className="px-3 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white rounded border border-border font-medium transition"
                  >
                    View details
                  </button>

                  <button
                    onClick={() => setActiveAIFinding(finding)}
                    className="px-3 py-1.5 bg-tech-blue/20 hover:bg-tech-blue/30 text-tech-blue rounded border border-tech-blue/30 font-medium flex items-center space-x-1 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Explain with AI</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Progressive Disclosure Evidence Drawer */}
      <EvidenceViewer
        finding={activeEvidenceFinding}
        onClose={() => setActiveEvidenceFinding(null)}
        onOpenAIModal={(f) => setActiveAIFinding(f)}
      />

      {/* AI Explanation Modal */}
      <AIExplanationModal
        finding={activeAIFinding}
        onClose={() => setActiveAIFinding(null)}
      />
    </div>
  );
};
