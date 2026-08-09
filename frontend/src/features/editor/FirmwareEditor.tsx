import React, { useState, useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { 
  FileCode, Save, RotateCcw, Copy, Check, AlertTriangle, 
  ShieldAlert, CheckCircle2, ChevronRight, Sparkles, Wand2
} from 'lucide-react';
import { Project, AnalysisResult, Finding } from '../../types';
import { ApiService } from '../../services/api';
import { DEMO_FIRMWARE_C_CODE } from '../../services/demoData';

interface FirmwareEditorProps {
  project: Project | null;
  analysisResult: AnalysisResult | null;
  initialFileName?: string;
  initialLineNumber?: number;
  onAnalysisUpdated: (newResult: AnalysisResult) => void;
}

export const FirmwareEditor: React.FC<FirmwareEditorProps> = ({
  project,
  analysisResult,
  initialFileName,
  initialLineNumber,
  onAnalysisUpdated
}) => {
  const fileList = project?.firmwareFiles && project.firmwareFiles.length > 0 
    ? project.firmwareFiles 
    : ["firmware_conflict.c"];

  const [activeFileName, setActiveFileName] = useState<string>(initialFileName || fileList[0]);
  
  // Working copies state: map of filename -> current edited text
  const [workingCopies, setWorkingCopies] = useState<Record<string, string>>(() => {
    const initialMap: Record<string, string> = {};
    fileList.forEach(f => {
      initialMap[f] = project?.rawFirmwareFiles?.[f] || DEMO_FIRMWARE_C_CODE;
    });
    return initialMap;
  });

  // Original copies state (for Discard Changes)
  const [originalCopies] = useState<Record<string, string>>(() => {
    const initialMap: Record<string, string> = {};
    fileList.forEach(f => {
      initialMap[f] = project?.rawFirmwareFiles?.[f] || DEMO_FIRMWARE_C_CODE;
    });
    return initialMap;
  });

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [recheckComparison, setRecheckComparison] = useState<{
    beforeCount: number;
    afterCount: number;
    resolvedResources: string[];
  } | null>(null);

  const editorRef = useRef<any>(null);

  // Sync working copy if initialFileName or project changes
  useEffect(() => {
    if (initialFileName && fileList.includes(initialFileName)) {
      setActiveFileName(initialFileName);
    }
  }, [initialFileName]);

  const currentCode = workingCopies[activeFileName] ?? DEMO_FIRMWARE_C_CODE;
  const isModified = workingCopies[activeFileName] !== originalCopies[activeFileName];

  // Jump to target line on Monaco mount
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Define custom FirmWhere Dark theme
    monaco.editor.defineTheme('firmwhere-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A737D', fontStyle: 'italic' },
        { token: 'keyword', foreground: '3B82F6', fontStyle: 'bold' },
        { token: 'type', foreground: 'F59E0B' },
        { token: 'string', foreground: '10B981' },
        { token: 'number', foreground: 'F472B6' },
      ],
      colors: {
        'editor.background': '#0B0D0F',
        'editor.foreground': '#F5F7FA',
        'editor.lineHighlightBackground': '#171B1F',
        'editorCursor.foreground': '#3B82F6',
        'editorLineNumber.foreground': '#4B5563',
        'editorLineNumber.activeForeground': '#F5F7FA',
      }
    });

    monaco.editor.setTheme('firmwhere-dark');

    if (initialLineNumber && initialLineNumber > 0) {
      setTimeout(() => {
        editor.revealLineInCenter(initialLineNumber);
        editor.setPosition({ lineNumber: initialLineNumber, column: 1 });
        editor.focus();
      }, 200);
    }
  };

  // Add inline problem markers for findings in active file
  useEffect(() => {
    if (!editorRef.current || !analysisResult) return;

    const criticalFindings = analysisResult.findings.filter(f => 
      f.severity === 'critical' && 
      f.evidence.some(e => e.source.includes(activeFileName))
    );

    const decorations = criticalFindings.flatMap(f => {
      const fwEv = f.evidence.find(e => e.type === 'firmware' && e.source.includes(activeFileName));
      if (!fwEv) return [];

      return [{
        range: {
          startLineNumber: fwEv.line,
          startColumn: 1,
          endLineNumber: fwEv.line,
          endColumn: 100
        },
        options: {
          isWholeLine: true,
          className: 'bg-status-critical/15 border-l-4 border-status-critical',
          glyphMarginClassName: 'bg-status-critical text-white font-bold text-xs flex items-center justify-center rounded-full',
          hoverMessage: { value: `**FirmWhere Problem on ${f.resource}**: ${f.title}\n\n*${f.reason}*` }
        }
      }];
    });

    editorRef.current.deltaDecorations([], decorations);
  }, [activeFileName, analysisResult]);

  const handleCodeChange = (value?: string) => {
    if (value !== undefined) {
      setWorkingCopies(prev => ({
        ...prev,
        [activeFileName]: value
      }));
    }
  };

  const handleDiscardChanges = () => {
    setWorkingCopies(prev => ({
      ...prev,
      [activeFileName]: originalCopies[activeFileName] || DEMO_FIRMWARE_C_CODE
    }));
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [parseError, setParseError] = useState<{ file: string; line: number; detail: string } | null>(null);

  const handleSaveAndRecheck = async () => {
    if (!project) return;
    setIsSaving(true);
    setRecheckComparison(null);
    setParseError(null);

    // Client-side quick structural check for unbalanced braces before sending
    const openB = (currentCode.match(/\{/g) || []).length;
    const closeB = (currentCode.match(/\}/g) || []).length;
    if (openB !== closeB) {
      let errLine = 1;
      const lines = currentCode.split('\n');
      let bCount = 0;
      for (let i = 0; i < lines.length; i++) {
        bCount += (lines[i].match(/\{/g) || []).length - (lines[i].match(/\}/g) || []).length;
        if (bCount !== 0) errLine = i + 1;
      }
      setParseError({
        file: activeFileName,
        line: errLine,
        detail: `Unbalanced braces in ${activeFileName}: found ${openB} '{' and ${closeB} '}'. Check for missing closing brace.`
      });
      setIsSaving(false);
      return;
    }

    const beforeCritical = analysisResult?.summary.criticalCount || 0;

    try {
      const newResult = await ApiService.updateFirmwareContent(project.id, activeFileName, currentCode);
      const afterCritical = newResult.summary.criticalCount;

      // Identify resolved findings
      const prevCriticalResources = (analysisResult?.findings || [])
        .filter(f => f.severity === 'critical')
        .map(f => f.resource);

      const newCriticalResources = newResult.findings
        .filter(f => f.severity === 'critical')
        .map(f => f.resource);

      const resolved = prevCriticalResources.filter(r => !newCriticalResources.includes(r));

      setRecheckComparison({
        beforeCount: beforeCritical,
        afterCount: afterCritical,
        resolvedResources: resolved
      });

      onAnalysisUpdated(newResult);
    } catch (err: any) {
      if (err && err.error === 'parse_error') {
        setParseError({
          file: err.file || activeFileName,
          line: err.line || 1,
          detail: err.detail || 'FirmWhere could not parse the code syntax.'
        });
      } else {
        console.error("Re-check failed:", err);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Find relevant active findings for the current file
  const fileFindings = (analysisResult?.findings || []).filter(f =>
    f.evidence.some(e => e.source.includes(activeFileName))
  );

  return (
    <div className="space-y-4 max-w-6xl mx-auto py-2 font-sans select-none text-xs">
      
      {/* Top Banner & Header */}
      <div className="p-4 bg-bg-surface border border-border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileCode className="w-5 h-5 text-tech-blue" />
            Firmware Source Code Editor
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Edit HAL firmware C code and run deterministic re-checks before board bring-up.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {isModified && (
            <button
              onClick={handleDiscardChanges}
              className="px-3 py-1.5 bg-bg-elevated hover:bg-border text-gray-300 rounded border border-border flex items-center space-x-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard Changes</span>
            </button>
          )}

          <button
            onClick={handleCopyCode}
            className="px-3 py-1.5 bg-bg-elevated hover:bg-border text-gray-200 rounded border border-border flex items-center space-x-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied!" : "Copy Code"}</span>
          </button>

          <button
            onClick={handleSaveAndRecheck}
            disabled={isSaving}
            className="px-4 py-1.5 bg-tech-blue hover:bg-blue-600 text-white font-semibold rounded flex items-center space-x-1.5 transition shadow-sm disabled:opacity-50"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
            <span>{isSaving ? "Re-checking..." : "Save & Re-check"}</span>
          </button>
        </div>
      </div>

      {/* Code Needs Attention Parse Error Banner */}
      {parseError && (
        <div className="p-4 bg-status-critical/10 border border-status-critical/40 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-status-critical/20 border border-status-critical/40 flex items-center justify-center text-status-critical shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-status-critical text-sm flex items-center gap-2">
                <span>Code needs attention — Parsing Error</span>
                <span className="font-mono text-xs text-white px-2 py-0.5 bg-bg-surface border border-border rounded">
                  {parseError.file} · Line {parseError.line}
                </span>
              </div>
              <p className="text-gray-200">
                We couldn't analyze this file because FirmWhere couldn't parse the code syntax.
              </p>
              <div className="font-mono text-[11px] text-status-critical bg-bg-surface p-2 rounded border border-status-critical/30">
                {parseError.detail}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (editorRef.current) {
                editorRef.current.revealLineInCenter(parseError.line);
                editorRef.current.setPosition({ lineNumber: parseError.line, column: 1 });
                editorRef.current.focus();
              }
            }}
            className="px-3.5 py-1.5 bg-status-critical text-white font-semibold rounded shrink-0 flex items-center space-x-1 hover:bg-red-600 transition"
          >
            <span>Go to line {parseError.line}</span>
          </button>
        </div>
      )}

      {/* Re-check Comparison Banner */}
      {recheckComparison && (
        <div className="p-4 bg-bg-surface border border-tech-blue/40 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-tech-blue/20 border border-tech-blue/40 flex items-center justify-center text-tech-blue">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">Deterministic Validation Pass Complete</div>
              <div className="text-gray-300 mt-0.5">
                Problems Before: <strong className="text-status-critical">{recheckComparison.beforeCount}</strong>
                {' → '}
                Problems Remaining: <strong className="text-white">{recheckComparison.afterCount}</strong>
              </div>
            </div>
          </div>

          {recheckComparison.resolvedResources.length > 0 && (
            <div className="flex items-center space-x-2 bg-status-success/15 border border-status-success/30 px-3 py-1.5 rounded text-status-success font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>Resolved: {recheckComparison.resolvedResources.join(', ')}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Left File Explorer + Right Monaco Editor */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Left File Explorer */}
        <div className="bg-bg-surface border border-border rounded-lg p-3 space-y-3">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-border pb-2">
            Firmware Files
          </div>

          <div className="space-y-1">
            {fileList.map((filename) => {
              const fileIsModified = workingCopies[filename] !== originalCopies[filename];
              const isSelected = activeFileName === filename;

              return (
                <button
                  key={filename}
                  onClick={() => setActiveFileName(filename)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition ${
                    isSelected
                      ? 'bg-tech-blue/20 text-white font-semibold border border-tech-blue/40'
                      : 'text-gray-300 hover:bg-bg-elevated border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <FileCode className={`w-4 h-4 ${isSelected ? 'text-tech-blue' : 'text-gray-400'}`} />
                    <span className="truncate">{filename}</span>
                  </div>

                  {fileIsModified && (
                    <span className="w-2 h-2 rounded-full bg-status-warning shrink-0" title="Unsaved changes" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active File Findings Summary */}
          <div className="pt-3 border-t border-border space-y-2">
            <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              File Findings ({fileFindings.length})
            </div>

            {fileFindings.length === 0 ? (
              <div className="text-[11px] text-status-success flex items-center space-x-1.5 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>No problems in this file</span>
              </div>
            ) : (
              fileFindings.map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    const fwEv = f.evidence.find(e => e.type === 'firmware');
                    if (fwEv && editorRef.current) {
                      editorRef.current.revealLineInCenter(fwEv.line);
                      editorRef.current.setPosition({ lineNumber: fwEv.line, column: 1 });
                      editorRef.current.focus();
                    }
                  }}
                  className="w-full text-left p-2 bg-bg-elevated hover:bg-border/60 border border-border rounded space-y-0.5 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-white">{f.resource}</span>
                    <span className="text-[10px] text-status-critical font-semibold uppercase">
                      Line {f.evidence.find(e => e.type === 'firmware')?.line || 1}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-300 truncate">{f.title}</div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Monaco Editor Window */}
        <div className="md:col-span-3 bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col min-h-[550px]">
          {/* Editor Sub-Header */}
          <div className="p-3 bg-bg-elevated border-b border-border flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-white font-bold">{activeFileName}</span>
              {isModified ? (
                <span className="text-status-warning text-[10px] font-sans px-2 py-0.5 bg-status-warning/15 border border-status-warning/30 rounded">
                  ● Unsaved changes
                </span>
              ) : (
                <span className="text-gray-400 text-[10px] font-sans">✓ Saved working copy</span>
              )}
            </div>

            <div className="text-gray-400 text-[11px] font-sans">
              Press <kbd className="px-1 bg-bg-surface border border-border rounded">Ctrl+F</kbd> to search
            </div>
          </div>

          {/* Monaco Editor Canvas */}
          <div className="flex-1 min-h-[480px]">
            <Editor
              height="100%"
              defaultLanguage="cpp"
              language="cpp"
              value={currentCode}
              onChange={handleCodeChange}
              onMount={handleEditorMount}
              options={{
                fontSize: 13,
                fontFamily: "'Fira Code', 'Consolas', monospace",
                minimap: { enabled: false },
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                glyphMargin: true,
                folding: true,
                lineDecorationsWidth: 10,
                renderLineHighlight: 'all',
              }}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
