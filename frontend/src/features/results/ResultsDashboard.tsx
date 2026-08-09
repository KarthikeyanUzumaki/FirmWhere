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
  onChangeMCU?: () => void;
  onReplaceFiles?: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  analysisResult,
  onReanalyze,
  isAnalyzing,
  onOpenPinMap,
  onOpenInEditor,
  onChangeMCU,
  onReplaceFiles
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

  const isArchMismatch = analysisResult.architectureCheck && !analysisResult.architectureCheck.compatible;
  const arch = analysisResult.architectureCheck;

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

    const matchesSearch = searchQuery === '' || 
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.hardwareAssignment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.firmwareAssignment.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar with Health Score */}
      <div className="p-4 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-black/20">
        <div className="flex items-center space-x-4">
          <div className={`w-14 h-14 rounded-full flex flex-col items-center justify-center border-2 font-mono ${
            analysisResult.healthScore > 80 ? 'border-status-success text-status-success bg-status-success/10' :
            analysisResult.healthScore > 50 ? 'border-status-warning text-status-warning bg-status-warning/10' :
            'border-status-critical text-status-critical bg-status-critical/10'
          }`}>
            <span className="text-lg font-extrabold leading-none">{analysisResult.healthScore}</span>
            <span className="text-[9px] opacity-75">Health</span>
          </div>

          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Validation Summary</span>
            </h2>
            <p className="text-xs text-gray-400">
              Deterministic validation engine results for hardware and firmware configuration.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {onOpenPinMap && (
            <button
              onClick={onOpenPinMap}
              className="px-3 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 text-xs font-medium rounded border border-border flex items-center space-x-1.5 transition"
            >
              <Cpu className="w-3.5 h-3.5 text-tech-blue" />
              <span>Inspect MCU Pinout</span>
            </button>
          )}

          <button
            onClick={onReanalyze}
            disabled={isAnalyzing}
            className="px-3.5 py-1.5 bg-tech-blue hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-semibold rounded flex items-center space-x-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>Re-Check</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div 
          onClick={() => setSelectedTab('critical')}
          className={`p-3 rounded-lg border cursor-pointer transition ${
            selectedTab === 'critical' ? 'bg-status-critical/15 border-status-critical' : 'bg-bg-surface border-border hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">Needs Attention</span>
            <ShieldAlert className="w-4 h-4 text-status-critical" />
          </div>
          <div className="text-xl font-extrabold text-status-critical mt-1">{summary.criticalCount}</div>
        </div>

        <div 
          onClick={() => setSelectedTab('warning')}
          className={`p-3 rounded-lg border cursor-pointer transition ${
            selectedTab === 'warning' ? 'bg-status-warning/15 border-status-warning' : 'bg-bg-surface border-border hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">Check This</span>
            <AlertTriangle className="w-4 h-4 text-status-warning" />
          </div>
          <div className="text-xl font-extrabold text-status-warning mt-1">{summary.warningCount}</div>
        </div>

        <div 
          onClick={() => setSelectedTab('passed')}
          className={`p-3 rounded-lg border cursor-pointer transition ${
            selectedTab === 'passed' ? 'bg-status-success/15 border-status-success' : 'bg-bg-surface border-border hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">Looks Good</span>
            <CheckCircle2 className="w-4 h-4 text-status-success" />
          </div>
          <div className="text-xl font-extrabold text-status-success mt-1">{summary.passedCount}</div>
        </div>

        <div 
          onClick={() => setSelectedTab('all')}
          className={`p-3 rounded-lg border cursor-pointer transition ${
            selectedTab === 'all' ? 'bg-tech-blue/15 border-tech-blue' : 'bg-bg-surface border-border hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">Total Checks</span>
            <FileText className="w-4 h-4 text-tech-blue" />
          </div>
          <div className="text-xl font-extrabold text-white mt-1">{summary.totalChecks}</div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1 p-1 bg-bg-surface border border-border rounded-lg text-xs font-medium">
          {['critical', 'warning', 'passed', 'all'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-3 py-1.5 rounded capitalize transition ${
                selectedTab === tab ? 'bg-tech-blue text-white font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab === 'critical' ? `Needs Attention (${summary.criticalCount})` :
               tab === 'warning' ? `Check This (${summary.warningCount})` :
               tab === 'passed' ? `Looks Good (${summary.passedCount})` : `All (${summary.totalChecks})`}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search findings or resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 pl-9 pr-3 py-1.5 bg-bg-surface border border-border rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tech-blue transition"
          />
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-3">
        {filteredFindings.length > 0 ? (
          filteredFindings.map((finding) => (
            <div
              key={finding.id}
              className="p-4 bg-bg-surface border border-border hover:border-gray-600 rounded-lg space-y-3 transition shadow-md hover-glow-card"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-2.5">
                <div className="flex items-center space-x-2.5">
                  {finding.severity === 'critical' && <ShieldAlert className="w-4 h-4 text-status-critical shrink-0" />}
                  {finding.severity === 'warning' && <AlertTriangle className="w-4 h-4 text-status-warning shrink-0" />}
                  {finding.severity === 'passed' && <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />}
                  <span className="font-bold text-sm text-white">{finding.title}</span>
                  <span className="font-mono text-xs px-2 py-0.5 bg-bg-elevated border border-border rounded text-tech-blue font-bold">
                    {finding.resource}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-[11px]">
                  <span className={`px-2 py-0.5 rounded font-semibold uppercase ${
                    finding.severity === 'critical' ? 'bg-status-critical/20 text-status-critical' :
                    finding.severity === 'warning' ? 'bg-status-warning/20 text-status-warning' :
                    'bg-status-success/20 text-status-success'
                  }`}>
                    {finding.severity}
                  </span>
                </div>
              </div>

              {/* Assignment Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-2.5 bg-bg-elevated border border-border rounded space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans">Hardware Expects</span>
                  <div className="text-gray-200 font-semibold">{finding.hardwareAssignment}</div>
                </div>

                <div className="p-2.5 bg-bg-elevated border border-border rounded space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans">Firmware Configures</span>
                  <div className="text-gray-200 font-semibold">{finding.firmwareAssignment}</div>
                </div>
              </div>

              {/* Reason & Recommendation */}
              <div className="text-xs text-gray-300 space-y-1 font-sans">
                <p><strong className="text-white">Reason:</strong> {finding.reason}</p>
                <p><strong className="text-tech-blue">Recommendation:</strong> {finding.recommendation}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 pt-1 border-t border-border/30 text-xs">
                {finding.evidence.length > 0 && (
                  <button
                    onClick={() => setActiveEvidenceFinding(finding)}
                    className="px-2.5 py-1 bg-bg-elevated hover:bg-border text-gray-300 hover:text-white rounded border border-border flex items-center space-x-1.5 transition text-[11px]"
                  >
                    <FileText className="w-3.5 h-3.5 text-tech-blue" />
                    <span>View Evidence ({finding.evidence.length})</span>
                  </button>
                )}

                {onOpenInEditor && finding.evidence.find(e => e.type === 'firmware') && (
                  <button
                    onClick={() => {
                      const fwEv = finding.evidence.find(e => e.type === 'firmware');
                      if (fwEv) {
                        onOpenInEditor(fwEv.source.split(':')[0], fwEv.line);
                      }
                    }}
                    className="px-2.5 py-1 bg-bg-elevated hover:bg-border text-gray-300 hover:text-white rounded border border-border flex items-center space-x-1.5 transition text-[11px]"
                  >
                    <span>Open in Code</span>
                  </button>
                )}

                <button
                  onClick={() => setActiveAIFinding(finding)}
                  className="px-2.5 py-1 bg-tech-blue/20 hover:bg-tech-blue/30 text-tech-blue rounded border border-tech-blue/30 flex items-center space-x-1.5 transition text-[11px] font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-tech-blue" />
                  <span>Explain Conflict</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center bg-bg-surface border border-border rounded-lg text-gray-400 text-xs font-sans">
            No findings match your filter or search query.
          </div>
        )}
      </div>

      {/* Modals */}
      {activeEvidenceFinding && (
        <EvidenceViewer
          finding={activeEvidenceFinding}
          onClose={() => setActiveEvidenceFinding(null)}
          onOpenAIModal={(f) => setActiveAIFinding(f)}
          onOpenInEditor={onOpenInEditor}
        />
      )}

      {activeAIFinding && (
        <AIExplanationModal
          finding={activeAIFinding}
          onClose={() => setActiveAIFinding(null)}
        />
      )}
    </div>
  );
};
