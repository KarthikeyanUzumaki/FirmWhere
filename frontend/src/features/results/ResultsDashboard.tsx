import React, { useState } from 'react';
import { 
  ShieldAlert, AlertTriangle, CheckCircle2, Search, Filter, 
  FileText, Code2, Sparkles, ArrowRight, RefreshCw, Cpu, Layers 
} from 'lucide-react';
import { AnalysisResult, Finding, FindingSeverity } from '../../types';
import { EvidenceViewer } from '../../components/visualization/EvidenceViewer';
import { AIExplanationModal } from '../../components/visualization/AIExplanationModal';

interface ResultsDashboardProps {
  analysisResult: AnalysisResult | null;
  onReanalyze: () => void;
  isAnalyzing: boolean;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  analysisResult,
  onReanalyze,
  isAnalyzing
}) => {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [activeEvidenceFinding, setActiveEvidenceFinding] = useState<Finding | null>(null);
  const [activeAIFinding, setActiveAIFinding] = useState<Finding | null>(null);

  if (!analysisResult) {
    return (
      <div className="p-12 text-center font-mono text-gray-500 space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-tech-blue" />
        <div className="text-sm font-semibold text-gray-300">No analysis results loaded yet.</div>
        <button
          onClick={onReanalyze}
          className="px-4 py-2 bg-tech-blue text-white rounded text-xs font-bold font-mono"
        >
          Run Validation Engine
        </button>
      </div>
    );
  }

  const { healthScore, summary, findings } = analysisResult;

  // Filter findings
  const filteredFindings = findings.filter(f => {
    const matchesSeverity = selectedSeverity === 'all' || f.severity === selectedSeverity;
    const matchesQuery = searchQuery === '' || 
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.hardwareAssignment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.firmwareAssignment.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesQuery;
  });

  return (
    <div className="space-y-6 font-mono text-xs max-w-6xl mx-auto py-2">
      {/* Top Project Health Summary Bar */}
      <div className="p-6 bg-bg-surface border border-border rounded-lg grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        {/* Health Score Gauge */}
        <div className="flex items-center space-x-4 border-r border-border/80 pr-4">
          <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center shrink-0 ${
            healthScore >= 80 ? 'border-status-success text-status-success bg-status-success/10' :
            healthScore >= 50 ? 'border-status-warning text-status-warning bg-status-warning/10' :
            'border-status-critical text-status-critical bg-status-critical/10'
          }`}>
            <span className="text-xl font-extrabold">{healthScore}</span>
            <span className="text-[9px] uppercase font-bold text-gray-400">/ 100</span>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Project Health Index</div>
            <div className="text-sm font-bold text-white mt-0.5">
              {healthScore >= 80 ? 'HIGH COMPLIANCE' : healthScore >= 50 ? 'ACTION REQUIRED' : 'CRITICAL CONFLICTS'}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">
              STM32F446RE Bringup Validation
            </div>
          </div>
        </div>

        {/* Critical Metric */}
        <div className="p-3 bg-bg-elevated border border-status-critical/30 rounded flex items-center space-x-3">
          <div className="p-2 rounded bg-status-critical/20 text-status-critical">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase">Critical Conflicts</div>
            <div className="text-lg font-bold text-status-critical">{summary.criticalCount}</div>
          </div>
        </div>

        {/* Warnings Metric */}
        <div className="p-3 bg-bg-elevated border border-status-warning/30 rounded flex items-center space-x-3">
          <div className="p-2 rounded bg-status-warning/20 text-status-warning">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase">Warnings</div>
            <div className="text-lg font-bold text-status-warning">{summary.warningCount}</div>
          </div>
        </div>

        {/* Passed Metric */}
        <div className="p-3 bg-bg-elevated border border-status-success/30 rounded flex items-center space-x-3">
          <div className="p-2 rounded bg-status-success/20 text-status-success">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase">Passed Checks</div>
            <div className="text-lg font-bold text-status-success">{summary.passedCount}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3 bg-bg-surface border border-border rounded flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Severity Tabs */}
        <div className="flex items-center space-x-1">
          {[
            { id: 'all', label: `All Findings (${findings.length})` },
            { id: 'critical', label: `Critical (${summary.criticalCount})` },
            { id: 'warning', label: `Warnings (${summary.warningCount})` },
            { id: 'passed', label: `Passed (${summary.passedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedSeverity(tab.id)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition ${
                selectedSeverity === tab.id
                  ? 'bg-tech-blue text-white font-bold'
                  : 'text-gray-400 hover:text-white hover:bg-bg-elevated'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search pin, resource, component..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-bg-elevated border border-border rounded text-xs text-white placeholder-gray-500 focus:outline-none focus:border-tech-blue"
          />
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-4">
        {filteredFindings.length === 0 ? (
          <div className="p-8 text-center bg-bg-surface border border-border rounded text-gray-400">
            No findings match current filter criteria.
          </div>
        ) : (
          filteredFindings.map((finding) => (
            <div
              key={finding.id}
              className={`p-5 bg-bg-surface border rounded-lg space-y-4 transition ${
                finding.severity === 'critical' ? 'border-status-critical/50 hover:border-status-critical' :
                finding.severity === 'warning' ? 'border-status-warning/50 hover:border-status-warning' :
                'border-status-success/30 hover:border-status-success/60'
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 pb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-base font-bold text-white font-mono px-2.5 py-1 bg-bg-elevated border border-border rounded">
                    {finding.resource}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{finding.title}</h3>
                    <div className="text-[11px] text-gray-400">
                      Category: <span className="text-tech-cyan">{finding.category}</span>
                    </div>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center space-x-2">
                  <span className={`px-2.5 py-0.5 rounded font-bold uppercase text-[10px] tracking-wider ${
                    finding.severity === 'critical' ? 'bg-status-critical/20 text-status-critical border border-status-critical/40' :
                    finding.severity === 'warning' ? 'bg-status-warning/20 text-status-warning border border-status-warning/40' :
                    'bg-status-success/20 text-status-success border border-status-success/40'
                  }`}>
                    {finding.severity}
                  </span>

                  <span className="px-2.5 py-0.5 bg-tech-blue/20 text-tech-cyan border border-tech-blue/40 rounded font-bold uppercase text-[10px] tracking-wider">
                    {finding.confidence} Confidence
                  </span>
                </div>
              </div>

              {/* Assignments Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-bg-elevated border border-border/70 rounded space-y-1">
                  <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-tech-accent" /> Hardware Assignment
                  </div>
                  <div className="text-xs font-semibold text-white">{finding.hardwareAssignment}</div>
                  <div className="text-[10px] text-gray-500">
                    Source: {finding.evidence.find(e => e.type === 'hardware')?.source || 'hardware.csv'}
                  </div>
                </div>

                <div className="p-3 bg-bg-elevated border border-border/70 rounded space-y-1">
                  <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5 text-tech-cyan" /> Firmware HAL Assignment
                  </div>
                  <div className="text-xs font-semibold text-white">{finding.firmwareAssignment}</div>
                  <div className="text-[10px] text-gray-500">
                    Source: {finding.evidence.find(e => e.type === 'firmware')?.source || 'gpio.c'}
                  </div>
                </div>
              </div>

              {/* Root Cause & Action Footer */}
              <div className="p-3 bg-bg-card border border-border/60 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Deterministic Root Cause:</span>
                  <p className="text-xs text-gray-300 leading-snug">{finding.reason}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => setActiveEvidenceFinding(finding)}
                    className="px-3 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 hover:text-white rounded border border-border flex items-center space-x-1.5 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-tech-accent" />
                    <span>View Evidence</span>
                  </button>

                  <button
                    onClick={() => setActiveAIFinding(finding)}
                    className="px-3 py-1.5 bg-tech-blue/20 hover:bg-tech-blue/30 text-tech-cyan rounded border border-tech-blue/40 flex items-center space-x-1.5 transition"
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

      {/* Modals */}
      <EvidenceViewer
        finding={activeEvidenceFinding}
        onClose={() => setActiveEvidenceFinding(null)}
        onOpenAIModal={(f) => setActiveAIFinding(f)}
      />

      <AIExplanationModal
        finding={activeAIFinding}
        onClose={() => setActiveAIFinding(null)}
      />
    </div>
  );
};
