import React, { useState, useEffect } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { AppSidebar } from './components/layout/AppSidebar';
import { LandingPage } from './features/landing/LandingPage';
import { ResultsDashboard } from './features/results/ResultsDashboard';
import { MCUPinMap } from './components/visualization/MCUPinMap';
import { CreateProjectWizard } from './features/projects/CreateProjectWizard';
import { FirmwareEditor } from './features/editor/FirmwareEditor';
import { PinMappingTable } from './features/pinmapping/PinMappingTable';

import { Project, AnalysisResult } from './types';
import { ApiService } from './services/api';
import { SAMPLE_STM32_DEMO_PROJECT, SAMPLE_ANALYSIS_RESULT } from './services/demoData';

export function App() {
  const [activeView, setActiveView] = useState<string>('landing');
  const [currentProject, setCurrentProject] = useState<Project | null>(SAMPLE_STM32_DEMO_PROJECT);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(SAMPLE_ANALYSIS_RESULT);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Intro animation visit tracking
  const [isInitialAppVisit, setIsInitialAppVisit] = useState<boolean>(true);

  // Editor target state for line jumping
  const [editorTarget, setEditorTarget] = useState<{ filename: string; line: number } | null>(null);

  useEffect(() => {
    ApiService.getHealth()
      .then(() => {
        setIsBackendConnected(true);
        ApiService.loadDemoProject().then(proj => {
          setCurrentProject(proj);
          if (proj.lastAnalysisResult) {
            setAnalysisResult(proj.lastAnalysisResult);
          }
        });
      })
      .catch(() => {
        console.warn("Backend API unavailable. Running in client demo mode with demoData.");
        setIsBackendConnected(false);
        setCurrentProject(SAMPLE_STM32_DEMO_PROJECT);
        setAnalysisResult(SAMPLE_ANALYSIS_RESULT);
      });
  }, []);

  const handleRunAnalysis = async () => {
    if (!currentProject) return;
    setIsAnalyzing(true);
    try {
      const res = await ApiService.validateProject(currentProject.id);
      setAnalysisResult(res);
      const updatedProj = await ApiService.getProject(currentProject.id);
      setCurrentProject(updatedProj);
      setActiveView('results');
    } catch (err) {
      console.error("Analysis failed:", err);
      setAnalysisResult(SAMPLE_ANALYSIS_RESULT);
      setActiveView('results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadDemo = async () => {
    setIsAnalyzing(true);
    try {
      const demoProj = await ApiService.loadDemoProject();
      setCurrentProject(demoProj);
      if (demoProj.lastAnalysisResult) {
        setAnalysisResult(demoProj.lastAnalysisResult);
      } else {
        const res = await ApiService.validateProject(demoProj.id);
        setAnalysisResult(res);
      }
      setActiveView('results');
    } catch (err) {
      console.error("Failed to load demo:", err);
      setCurrentProject(SAMPLE_STM32_DEMO_PROJECT);
      setAnalysisResult(SAMPLE_ANALYSIS_RESULT);
      setActiveView('results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleProjectCreated = (proj: Project) => {
    setCurrentProject(proj);
    if (proj.lastAnalysisResult) {
      setAnalysisResult(proj.lastAnalysisResult);
    }
    setActiveView('results');
  };

  const handleOpenInEditor = (filename: string, line: number) => {
    setEditorTarget({ filename, line });
    setActiveView('editor');
  };

  const handleOpenMCU = (pinName: string) => {
    setActiveView('pinmap');
  };

  const handleAnalysisUpdatedFromEditor = (newResult: AnalysisResult) => {
    setAnalysisResult(newResult);
    if (currentProject) {
      setCurrentProject({
        ...currentProject,
        lastAnalysisResult: newResult
      });
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-bg-dark text-gray-100 font-sans selection:bg-tech-blue selection:text-white">
      {/* Render sidebar strictly on internal pages, NOT on Landing page */}
      {activeView !== 'landing' && (
        <AppSidebar
          activeView={activeView}
          setActiveView={setActiveView}
          currentProject={currentProject}
        />
      )}

      {/* Main Outer Scroll Container: Encompasses Sticky Translucent 80% Header + Content */}
      <div className="flex-1 h-full flex flex-col overflow-y-auto relative">
        {/* Sticky Translucent 80% Header with Backdrop Blur */}
        <AppHeader
          currentProject={currentProject}
          activeView={activeView}
          setActiveView={setActiveView}
          isBackendConnected={isBackendConnected}
          onRunAnalysis={handleRunAnalysis}
          onLoadDemo={handleLoadDemo}
          isAnalyzing={isAnalyzing}
        />

        {/* Page Content Area */}
        <main className={`flex-1 bg-bg-dark ${activeView === 'landing' ? 'p-0' : 'p-4 sm:p-6'}`}>
          {activeView === 'landing' && (
            <LandingPage
              onAnalyzeProject={() => setActiveView('upload')}
              onLoadDemo={handleLoadDemo}
              isInitialAppVisit={isInitialAppVisit}
              onIntroComplete={() => setIsInitialAppVisit(false)}
            />
          )}

          {activeView === 'results' && (
            <div key={`view-results`} className="animate-page-entrance">
              <ResultsDashboard
                analysisResult={analysisResult}
                onReanalyze={handleRunAnalysis}
                isAnalyzing={isAnalyzing}
                onOpenPinMap={() => setActiveView('pinmap')}
                onOpenInEditor={handleOpenInEditor}
              />
            </div>
          )}

          {activeView === 'pinmapping' && (
            <div key={`view-pinmapping`} className="animate-page-entrance">
              <PinMappingTable
                project={currentProject}
                analysisResult={analysisResult}
                onOpenInEditor={handleOpenInEditor}
                onOpenMCU={handleOpenMCU}
              />
            </div>
          )}

          {activeView === 'editor' && (
            <div key={`view-editor`} className="animate-page-entrance">
              <FirmwareEditor
                project={currentProject}
                analysisResult={analysisResult}
                initialFileName={editorTarget?.filename}
                initialLineNumber={editorTarget?.line}
                onAnalysisUpdated={handleAnalysisUpdatedFromEditor}
              />
            </div>
          )}

          {activeView === 'pinmap' && (
            <div key={`view-pinmap`} className="animate-page-entrance">
              <MCUPinMap
                analysisResult={analysisResult}
              />
            </div>
          )}

          {activeView === 'upload' && (
            <div key={`view-upload`} className="animate-page-entrance">
              <CreateProjectWizard
                onProjectCreated={handleProjectCreated}
                onLoadDemo={handleLoadDemo}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
