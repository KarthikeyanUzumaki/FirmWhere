import React, { useState, useEffect } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { AppSidebar } from './components/layout/AppSidebar';
import { LandingPage } from './features/landing/LandingPage';
import { ResultsDashboard } from './features/results/ResultsDashboard';
import { MCUPinMap } from './components/visualization/MCUPinMap';
import { ConfigReview } from './features/configuration/ConfigReview';
import { CreateProjectWizard } from './features/projects/CreateProjectWizard';

import { Project, AnalysisResult } from './types';
import { ApiService } from './services/api';
import { SAMPLE_STM32_DEMO_PROJECT, SAMPLE_ANALYSIS_RESULT } from './services/demoData';

export function App() {
  const [activeView, setActiveView] = useState<string>('landing');
  const [currentProject, setCurrentProject] = useState<Project | null>(SAMPLE_STM32_DEMO_PROJECT);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(SAMPLE_ANALYSIS_RESULT);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Initial check on API backend connection & load demo
  useEffect(() => {
    ApiService.getHealth()
      .then(() => {
        setIsBackendConnected(true);
        // Load default project from backend API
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

  return (
    <div className="min-h-screen bg-bg-dark text-gray-100 flex flex-col font-sans selection:bg-tech-blue selection:text-white">
      {/* Top Engineering Header */}
      <AppHeader
        currentProject={currentProject}
        activeView={activeView}
        setActiveView={setActiveView}
        isBackendConnected={isBackendConnected}
        onRunAnalysis={handleRunAnalysis}
        onLoadDemo={handleLoadDemo}
        isAnalyzing={isAnalyzing}
      />

      {/* Body Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <AppSidebar
          activeView={activeView}
          setActiveView={setActiveView}
          currentProject={currentProject}
        />

        {/* Main Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-bg-dark">
          {activeView === 'landing' && (
            <LandingPage
              onAnalyzeProject={() => setActiveView('upload')}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeView === 'results' && (
            <ResultsDashboard
              analysisResult={analysisResult}
              onReanalyze={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
            />
          )}

          {activeView === 'pinmap' && (
            <MCUPinMap
              analysisResult={analysisResult}
            />
          )}

          {activeView === 'config' && (
            <ConfigReview
              project={currentProject}
            />
          )}

          {activeView === 'upload' && (
            <CreateProjectWizard
              onProjectCreated={handleProjectCreated}
              onLoadDemo={handleLoadDemo}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
