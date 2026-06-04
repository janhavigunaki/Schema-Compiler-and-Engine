import React, { useState, useEffect } from 'react';
import { CompileResult, EvaluationSummary } from './types';
import CompilerTab from './components/CompilerTab';
import SimulatorTab from './components/SimulatorTab';
import EvaluationTab from './components/EvaluationTab';
import { Database, Layout, Sparkles, Cpu, AlertTriangle, CheckCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'compiler' | 'simulator' | 'evaluation'>('compiler');
  
  // Compiler state parameters
  const [prompt, setPrompt] = useState<string>(
    'Build a CRM with login, contacts, pipeline stages, role-based access for agents/managers, a premium plan with Stripe payments, and an admin analytics dashboard with sales logs.'
  );
  const [model, setModel] = useState<string>('gemini-3.5-flash');
  const [forceMock, setForceMock] = useState<boolean>(true); // will inspect server configuration on load
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileStep, setCompileStep] = useState<number>(0);
  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);

  // Evaluation states
  const [isRunningSuite, setIsRunningSuite] = useState<boolean>(false);
  const [evalSummary, setEvalSummary] = useState<EvaluationSummary | null>(null);

  // Health and config status
  const [healthStatus, setHealthStatus] = useState<{
    status: string;
    isGeminiKeyConfigured: boolean;
    activeServerTime: string;
  } | null>(null);

  // Inspect server health and security key configurations on launch
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHealthStatus(data);
        if (data.isGeminiKeyConfigured) {
          // If Gemini key is set, default to live generative executions!
          setForceMock(false);
        } else {
          setForceMock(true);
        }
      })
      .catch((err) => {
        console.warn('Unable to query local server status, defaulting to simulation models', err);
        setForceMock(true);
      });
  }, []);

  // Trigger compiler pipelines sequentially
  const handleCompile = async () => {
    if (!prompt.trim()) return;

    setIsCompiling(true);
    setCompileResult(null);

    // Simulate multi-stage visual compilation loops sequentially to give great UX
    setCompileStep(1); // Intent
    await new Promise((r) => setTimeout(r, 600));
    setCompileStep(2); // Structure mapping
    await new Promise((r) => setTimeout(r, 600));
    setCompileStep(3); // Code rendering
    await new Promise((r) => setTimeout(r, 600));
    setCompileStep(4); // Programmatic validator audits/repairs
    await new Promise((r) => setTimeout(r, 400));

    try {
      const response = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          model: model,
          forceMock: forceMock
        })
      });

      const compileData: CompileResult = await response.json();
      setCompileResult(compileData);

      // Instantly open the simulation tab to let the user play with it immediately!
      // This is dynamic, proactive UX
      setActiveTab('simulator');
    } catch (err) {
      console.error('Compiler error:', err);
    } finally {
      setIsCompiling(false);
      setCompileStep(0);
    }
  };

  // Run bulk diagnostic evaluations suite
  const handleRunEvalSuite = async () => {
    setIsRunningSuite(true);
    try {
      const response = await fetch('/api/eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          useMockEval: true, // Use fast simulated timing to keep browser responsive
          model: model
        })
      });

      const data: EvaluationSummary = await response.json();
      setEvalSummary(data);
    } catch (err) {
      console.error('Evaluation loop failed:', err);
    } finally {
      setIsRunningSuite(false);
    }
  };

  const loadPromptFromEval = (text: string) => {
    setPrompt(text);
    setActiveTab('compiler');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-all selection:bg-indigo-600/30 selection:text-indigo-200">
      
      {/* 1. Global Navigation Top Header */}
      <header className="bg-slate-900/65 border-b border-slate-850 px-6 py-4 sticky top-0 backdrop-blur-md z-30 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/30 text-indigo-400">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-100 tracking-tight text-lg flex items-center gap-2">
              <span>Schema Compiler & Engine</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Multi-stage system designer with self-repair verification systems</p>
          </div>
        </div>

        {/* Navigation Selector Buttons */}
        <div className="flex flex-wrap p-1 bg-slate-950 border border-slate-850 rounded-lg max-w-fit">
          <button
            onClick={() => setActiveTab('compiler')}
            id="tab-compiler"
            className={`py-1.5 px-4 rounded-md text-xs font-semibold font-sans tracking-wide transition-all ${
              activeTab === 'compiler'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Compiler Workbench
          </button>
          
          <button
            onClick={() => {
              // Ensure we warn if we jump with no loaded schema
              setActiveTab('simulator');
            }}
            id="tab-simulator"
            className={`py-1.5 px-4 rounded-md text-xs font-semibold font-sans tracking-wide transition-all ${
              activeTab === 'simulator'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sandbox Simulator
          </button>

          <button
            onClick={() => setActiveTab('evaluation')}
            id="tab-evaluation"
            className={`py-1.5 px-4 rounded-md text-xs font-semibold font-sans tracking-wide transition-all ${
              activeTab === 'evaluation'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Metrics & Evaluation
          </button>
        </div>
      </header>

      {/* Health / Alert Banner for Non-Configured Keys */}
      {healthStatus && !healthStatus.isGeminiKeyConfigured && (
        <div id="offline-fallback-warning-banner" className="bg-slate-900/40 border-b border-amber-500/10 px-6 py-2 flex items-center justify-between text-xs text-amber-400">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>Simulation Mode:</strong> No Google API Key found in env. Running compiles on robust pre-designed templates to preserve latency & cost.
            </span>
          </div>
          <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded uppercase font-mono tracking-wider font-bold h-fit hidden sm:inline">
            Offline Sandbox Active
          </span>
        </div>
      )}

      {/* 2. Main Tabbed Content Workspace */}
      <main className="flex-1 px-6 py-8 max-w-7xl w-full mx-auto">
        {activeTab === 'compiler' && (
          <CompilerTab
            prompt={prompt}
            setPrompt={setPrompt}
            model={model}
            setModel={setModel}
            forceMock={forceMock}
            setForceMock={setForceMock}
            isCompiling={isCompiling}
            compileStep={compileStep}
            compileResult={compileResult}
            onCompile={handleCompile}
            onSelectBenchmark={loadPromptFromEval}
          />
        )}

        {activeTab === 'simulator' && (
          <SimulatorTab schema={compileResult ? compileResult.finalSchema : null} />
        )}

        {activeTab === 'evaluation' && (
          <EvaluationTab
            onLoadPrompt={loadPromptFromEval}
            onRunEvalSuite={handleRunEvalSuite}
            isRunningSuite={isRunningSuite}
            evalSummary={evalSummary}
          />
        )}
      </main>

      {/* 3. Humble Footer */}
      <footer className="py-6 px-6 bg-slate-900/30 border-t border-slate-850 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 font-sans gap-2">
          <span>Enterprise Schema Compiler Standard Verification Suit.</span>
          <span>Google AI Studio Build Sandbox Environment.</span>
        </div>
      </footer>

    </div>
  );
}
