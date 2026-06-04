import React, { useState } from 'react';
import { CompileResult, FunctionalFeature } from '../types';
import { Play, Brain, CheckCircle, Database, Layers, Code, AlertTriangle, RefreshCw, Cpu } from 'lucide-react';

interface CompilerTabProps {
  prompt: string;
  setPrompt: (p: string) => void;
  model: string;
  setModel: (m: string) => void;
  forceMock: boolean;
  setForceMock: (b: boolean) => void;
  isCompiling: boolean;
  compileStep: number;
  compileResult: CompileResult | null;
  onCompile: () => void;
  onSelectBenchmark: (p: string) => void;
}

export default function CompilerTab({
  prompt,
  setPrompt,
  model,
  setModel,
  forceMock,
  setForceMock,
  isCompiling,
  compileStep,
  compileResult,
  onCompile,
  onSelectBenchmark
}: CompilerTabProps) {
  const [activeJsonTab, setActiveJsonTab] = useState<'ui' | 'api' | 'db' | 'auth' | 'intent' | 'design'>('ui');

  const suggestions = [
    { label: 'Stripe SaaS CRM', text: 'Build a CRM with login, contacts, pipeline stages, role-based access for agents/managers, a premium plan with Stripe payments, and an admin analytics dashboard with sales logs.' },
    { label: 'Edtech LMS Portal', text: 'Create a School Management Portal where Teachers publish homework assignments and test grades, Students view their scores, Admins manage enrollments, and parents pay tuition plans, gated under premium plans.' },
    { label: 'Helpdesk Ticketing', text: 'Helpdesk ticketing platform. Customers create issue tickets, Support Agents view, update status (Open/In Progress/Closed), Managers inspect KPI metrics, and Pro customers can trigger Priority Call integrations.' },
  ];

  const renderActiveJson = () => {
    if (!compileResult) return null;
    let dataToDisplay: any = {};

    switch (activeJsonTab) {
      case 'intent':
        dataToDisplay = compileResult.intent;
        break;
      case 'design':
        dataToDisplay = compileResult.systemDesign;
        break;
      case 'ui':
        dataToDisplay = compileResult.finalSchema?.ui;
        break;
      case 'api':
        dataToDisplay = compileResult.finalSchema?.api;
        break;
      case 'db':
        dataToDisplay = compileResult.finalSchema?.db;
        break;
      case 'auth':
        dataToDisplay = compileResult.finalSchema?.auth;
        break;
    }

    return (
      <pre className="text-xs font-mono text-emerald-400 overflow-auto max-h-[450px] p-4 bg-slate-950 rounded-lg border border-slate-800">
        {JSON.stringify(dataToDisplay, null, 2)}
      </pre>
    );
  };

  return (
    <div id="compiler-tab-viewport" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT: Compiler Inputs & Controls */}
      <div id="compiler-controls-panel" className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/30 text-indigo-400">
              <Cpu className="w-5 h-5" id="engine-icon" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 font-sans tracking-tight">Compiler Pipeline</h3>
              <p className="text-xs text-slate-400">Design your perfect full-stack system layout</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-300 mb-2 font-mono">APP DESIGN BRIEF INSTRUCTIONS</label>
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Build an e-commerce dashboard with Stripe pay, products schema and role gates..."
              className="w-full h-32 px-3 py-2 text-sm bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 resize-none placeholder-slate-500 transition-colors"
            />
          </div>

          {/* Prompt Suggestions */}
          <div className="mb-4" id="suggestions-block">
            <p className="text-[10px] font-mono text-slate-400 mb-2">QUICK TEST PRESETS</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  id={`btn-preset-${s.label.toLowerCase().replace(/\s+/g, '-')}`}
                  type="button"
                  onClick={() => onSelectBenchmark(s.text)}
                  disabled={isCompiling}
                  className="px-2 py-1 text-xs bg-slate-950 border border-slate-850 hover:border-slate-700/60 transition-all text-slate-300 rounded"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Model Configuration & Constraints */}
          <div className="bg-slate-950/70 border border-slate-850 rounded-lg p-3 mb-5" id="advanced-settings">
            <h4 className="text-[10px] font-mono text-slate-400 mb-2 uppercase tracking-wider">Compile Configuration</h4>
            
            <div className="grid grid-cols-2 gap-3 mb-2">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">COMPILER ENGINE</label>
                <select
                  id="model-selector"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                >
                  <option value="gemini-3.5-flash">Gemini 3.5 Flash (Fast)</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Heavy)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">API KEY SECRETS</label>
                <div className="flex items-center h-7 text-xs px-2 rounded bg-slate-900 border border-slate-800 text-slate-400 select-none">
                  {forceMock ? '⚠️ Simulated Fallback' : '🟢 Server Authorized'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="toggle-mock"
                checked={forceMock}
                onChange={(e) => setForceMock(e.target.checked)}
                className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-opacity-0 focus:ring-0"
              />
              <label htmlFor="toggle-mock" className="text-xs text-slate-300 cursor-pointer select-none">
                Force Offline Local Semantic Compiler <span className="text-[10px] text-slate-500 font-mono">(Latency &lt; 500ms)</span>
              </label>
            </div>
          </div>
        </div>

        <button
          onClick={onCompile}
          id="compile-cta-button"
          disabled={isCompiling || !prompt.trim()}
          className={`w-full py-3 px-4 rounded-lg font-sans font-medium text-sm flex items-center justify-center gap-2 transition-all ${
            isCompiling || !prompt.trim()
              ? 'bg-slate-850 text-slate-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:translate-y-[1px]'
          }`}
        >
          {isCompiling ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Generating Pipeline...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white text-white" />
              <span>Compile Unified Architecture</span>
            </>
          )}
        </button>
      </div>

      {/* RIGHT: Visual Multi-Stage Flow / Schema Output */}
      <div id="compiler-outputs-panel" className="lg:col-span-7 flex flex-col gap-6">
        {/* Pipeline Compilation Visualizer */}
        <div id="compilation-pipeline-status" className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-xs font-mono text-slate-400 mb-4 tracking-wider uppercase">Active Compiler Pipeline Flow</h3>
          
          <div className="grid grid-cols-4 gap-2 relative">
            {/* Stage 1: Intent Extraction */}
            <div id="stage-visual-1" className={`border rounded-lg p-3 text-center transition-all ${
              isCompiling && compileStep === 1
                ? 'border-indigo-400 bg-indigo-500/10 scale-102'
                : compileStep > 1 || compileResult
                ? 'border-emerald-500/30 bg-slate-950 text-slate-300'
                : 'border-slate-850 bg-slate-950/40 text-slate-600'
            }`}>
              <div className="flex justify-center mb-1">
                <Brain className={`w-5 h-5 ${compileStep >= 1 ? 'text-indigo-400' : 'text-slate-600'}`} />
              </div>
              <p className="text-[10px] font-mono leading-none">STAGE 1</p>
              <p className="text-[10px] font-semibold tracking-tight mt-1">Intent Parsing</p>
            </div>

            {/* Stage 2: System Design */}
            <div id="stage-visual-2" className={`border rounded-lg p-3 text-center transition-all ${
              isCompiling && compileStep === 2
                ? 'border-indigo-400 bg-indigo-500/10 scale-102'
                : compileStep > 2 || compileResult
                ? 'border-emerald-500/30 bg-slate-950 text-slate-300'
                : 'border-slate-850 bg-slate-950/40 text-slate-600'
            }`}>
              <div className="flex justify-center mb-1">
                <Layers className={`w-5 h-5 ${compileStep >= 2 ? 'text-violet-400' : 'text-slate-600'}`} />
              </div>
              <p className="text-[10px] font-mono leading-none">STAGE 2</p>
              <p className="text-[10px] font-semibold tracking-tight mt-1">System Design</p>
            </div>

            {/* Stage 3: Schema Generation */}
            <div id="stage-visual-3" className={`border rounded-lg p-3 text-center transition-all ${
              isCompiling && compileStep === 3
                ? 'border-indigo-400 bg-indigo-500/10 scale-102'
                : compileStep > 3 || compileResult
                ? 'border-emerald-500/30 bg-slate-950 text-slate-300'
                : 'border-slate-850 bg-slate-950/40 text-slate-600'
            }`}>
              <div className="flex justify-center mb-1">
                <Database className={`w-5 h-5 ${compileStep >= 3 ? 'text-teal-400' : 'text-slate-600'}`} />
              </div>
              <p className="text-[10px] font-mono leading-none">STAGE 3</p>
              <p className="text-[10px] font-semibold tracking-tight mt-1">Schema Compiler</p>
            </div>

            {/* Stage 4: Refinement / Repair */}
            <div id="stage-visual-4" className={`border rounded-lg p-3 text-center transition-all ${
              isCompiling && compileStep === 4
                ? 'border-indigo-400 bg-indigo-500/10 scale-102 font-bold animate-pulse'
                : compileResult
                ? 'border-emerald-500/30 bg-slate-950 text-slate-300'
                : 'border-slate-850 bg-slate-950/40 text-slate-600'
            }`}>
              <div className="flex justify-center mb-1">
                <Code className={`w-5 h-5 ${compileStep >= 4 || compileResult ? 'text-emerald-400' : 'text-slate-600'}`} />
              </div>
              <p className="text-[10px] font-mono leading-none">STAGE 4</p>
              <p className="text-[10px] font-semibold tracking-tight mt-1">Self-Repair</p>
            </div>
          </div>

          {/* Compilation Logs / Stats report */}
          {compileResult && (
            <div id="pipeline-telemetry-banner" className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-850 text-xs font-mono">
              <div className="p-2 bg-slate-950 rounded">
                <span className="text-slate-500 block text-[9px] uppercase">STATUS</span>
                <span className={compileResult.stats.success ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                  {compileResult.stats.success ? '🟢 PASS (VERIFIED)' : '🔴 UNOPTIMIZED'}
                </span>
              </div>
              <div className="p-2 bg-slate-950 rounded">
                <span className="text-slate-500 block text-[9px] uppercase">LATENCY</span>
                <span className="text-slate-200 block font-bold">{compileResult.stats.latencyMs.total} ms</span>
              </div>
              <div className="p-2 bg-slate-950 rounded">
                <span className="text-slate-500 block text-[9px] uppercase">REPAIR STEPS</span>
                <span className="text-slate-200 block font-bold">{compileResult.stats.repairCycles} loops</span>
              </div>
              <div className="p-2 bg-slate-950 rounded">
                <span className="text-slate-500 block text-[9px] uppercase">API VALUE COST</span>
                <span className="text-slate-200 block font-semibold">${compileResult.stats.costEstimate} USD</span>
              </div>
            </div>
          )}
        </div>

        {/* JSON Schema & Verification Diagnostic Terminal */}
        <div id="diagnostic-schema-terminal" className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3 mb-4" id="terminal-tab-bar">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider">Diagnostic Schema Files</h3>
            
            {compileResult && (
              <div className="flex flex-wrap gap-1">
                {(['ui', 'api', 'db', 'auth', 'intent', 'design'] as const).map((tab) => (
                  <button
                    key={tab}
                    id={`btn-tab-${tab}`}
                    onClick={() => setActiveJsonTab(tab)}
                    className={`px-2 py-1 text-xs font-mono rounded transition-colors ${
                      activeJsonTab === tab
                        ? 'bg-indigo-600/25 text-indigo-400 border border-indigo-500/30'
                        : 'text-slate-400 hover:bg-slate-950 border border-transparent'
                    }`}
                  >
                    {tab.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col justify-center min-h-[250px]" id="schema-viewer-canvas">
            {compileResult ? (
              <div className="flex flex-col gap-4">
                {/* Code viewport */}
                {renderActiveJson()}

                {/* Verification diagnostics details block */}
                <div className="bg-slate-950 border border-slate-850 rounded-lg p-3" id="diagnostic-warnings-block">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-850">
                    <span className="text-[10px] font-mono text-slate-400">PROGRAMMATIC SUITE DIAGNOSTICS</span>
                    {compileResult.validationReport.isValid ? (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                        <CheckCircle className="w-3 h-3" /> Validated Relational Integrity
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-500 flex items-center gap-1 font-mono">
                        <AlertTriangle className="w-3 h-3" /> Detected Mismatches
                      </span>
                    )}
                  </div>

                  {compileResult.validationReport.errors.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No syntax errors, orphan API endpoints, or role privilege inconsistencies found in the output schemas. Ready to inject into live workspace sandbox simulator!</p>
                  ) : (
                    <div className="max-h-[150px] overflow-auto space-y-2">
                      {compileResult.validationReport.errors.map((err, i) => (
                        <div key={i} className="flex gap-2 text-xs border-b border-slate-900/60 pb-1.5 last:border-0" id={`err-block-${i}`}>
                          <span className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded h-fit ${
                            err.severity === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {err.layer}
                          </span>
                          <div>
                            <p className="text-slate-200 font-sans">{err.message}</p>
                            {err.path && <p className="text-[10px] text-slate-500 font-mono">Path: {err.path}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Repair logs telemetry trace */}
                  {compileResult.repairAttempts.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-850" id="automated-repair-logs">
                      <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Compiler Deep Self-Repair History</span>
                      <div className="space-y-1">
                        {compileResult.repairAttempts.map((rep, idx) => (
                          <div key={idx} className="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>Loop #{idx + 1} ({rep.outcome === 'success' ? '🟢 Repaired' : '⚠️ Semi_resolved'})</span>
                            <span>{rep.timestamp.split('T')[1].slice(0,8)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-10" id="empty-state-compiler">
                <Brain className="w-12 h-12 mx-auto stroke-[1] text-slate-600 mb-3 animate-pulse" />
                <p className="font-sans text-sm">Waiting for design prompt instructions...</p>
                <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">Input your custom app brief or select one of our presets, and click Compile to spin up pages, db tables, and gateways.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
