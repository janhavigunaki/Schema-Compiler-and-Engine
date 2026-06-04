import React, { useState, useEffect } from 'react';
import { CompiledSchema, UIPage, UIComponent } from '../types';
import { Shield, Key, Sparkles, Database, Send, Terminal, AlertCircle, RefreshCw, Layers, CheckCircle, ExternalLink, Trash2 } from 'lucide-react';

interface SimulatorTabProps {
  schema: CompiledSchema | null;
}

interface TrafficLog {
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  role: string;
  status: 200 | 403 | 401 | 400 | 201;
  statusText: string;
  payload?: any;
  response: any;
}

export default function SimulatorTab({ schema }: SimulatorTabProps) {
  if (!schema) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500" id="empty-simulator-viewport">
        <Database className="w-16 h-16 mx-auto text-slate-700 stroke-[1] mb-4 animate-pulse" />
        <h3 className="font-sans font-semibold text-slate-200">Execution Awareness Simulator Locked</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Please compile an application schema in the first tab to boot this sandbox. The simulator will automatically parse the UI widgets, API paths, and DB models to instantiate a runtime environment.
        </p>
      </div>
    );
  }

  // Simulator global controller states
  const [activeRole, setActiveRole] = useState<string>(schema.auth.roles[0] || 'User');
  const [activePlan, setActivePlan] = useState<'free' | 'premium'>('free');
  const [activePageUrl, setActivePageUrl] = useState<string>('');
  
  // Simulated In-Memory Database
  const [simulatedDB, setSimulatedDB] = useState<Record<string, any[]>>({});
  // API Traffic Inspector Logs
  const [trafficLogs, setTrafficLogs] = useState<TrafficLog[]>([]);
  // Form input bindings
  const [formValues, setFormValues] = useState<Record<string, Record<string, string>>>({});
  // Dynamic alerts
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Initialize DB Seeds from API Mock structures
  const initializeDatabase = () => {
    const dbSeed: Record<string, any[]> = {};
    const initLogs: TrafficLog[] = [];

    // Map each API's successMockData GET routes to seed the collections
    schema.api.endpoints.forEach((ep) => {
      if (ep.method === 'GET' && ep.successMockData) {
        // Derive clean DB table identifier from api name or route path:
        // /api/contacts -> contacts
        const modelKey = ep.path.split('/api/').pop()?.split('/')[0] || ep.id;
        
        let seedRows = Array.isArray(ep.successMockData) ? ep.successMockData : [ep.successMockData];
        dbSeed[modelKey] = [...seedRows];

        initLogs.push({
          timestamp: new Date().toLocaleTimeString(),
          method: 'GET',
          endpoint: ep.path,
          role: 'SYSTEM_SEED',
          status: 200,
          statusText: 'SEEDED OK',
          response: seedRows
        });
      }
    });

    setSimulatedDB(dbSeed);
    setTrafficLogs(initLogs);
    
    // Set landing URL from first permitted page
    if (schema.ui.pages.length > 0) {
      setActivePageUrl(schema.ui.pages[0].url);
    }
  };

  useEffect(() => {
    initializeDatabase();
  }, [schema]);

  const addTrafficLog = (log: TrafficLog) => {
    setTrafficLogs((prev) => [log, ...prev].slice(0, 100));
  };

  const throwToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Simulated Client API call handler
  const triggerSimulatedCall = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', endpoint: string, body?: any) => {
    const timestamp = new Date().toLocaleTimeString();

    // 1. Locate defined API Endpoint Schema
    const endpointNoParams = endpoint.split('?')[0];
    const epSchema = schema.api.endpoints.find((ep) => {
      const regexPath = ep.path.replace(/:[a-zA-Z0-9_]+/g, '[a-zA-Z0-9_-]+');
      const testRegex = new RegExp(`^${regexPath}$`);
      return (testRegex.test(endpointNoParams) || ep.path === endpointNoParams) && ep.method === method;
    });

    if (!epSchema) {
      const resp = { error: '404 Endpoint Not Bound in API routing tables.' };
      addTrafficLog({
        timestamp,
        method,
        endpoint,
        role: activeRole,
        status: 404 as any,
        statusText: 'NOT FOUND',
        payload: body,
        response: resp
      });
      return resp;
    }

    // 2. Auth Gating verification
    if (epSchema.requiredRole && epSchema.requiredRole !== activeRole) {
      const resp = { error: `403 Access Denied. Required: ${epSchema.requiredRole}. Active: ${activeRole}` };
      addTrafficLog({
        timestamp,
        method,
        endpoint,
        role: activeRole,
        status: 403,
        statusText: 'FORBIDDEN (RBAC BLOCK)',
        payload: body,
        response: resp
      });
      throwToast(`Access Blocked: ${epSchema.requiredRole} role required!`, 'error');
      return resp;
    }

    // 3. Premium tier gating checks
    if (epSchema.gatedByPremium && activePlan === 'free') {
      const resp = { error: '402 Payment Required. Gated under Premium Billing plan features.' };
      addTrafficLog({
        timestamp,
        method,
        endpoint,
        role: activeRole,
        status: 402 as any,
        statusText: 'PAYMENT REQUIRED (PREMIUM)',
        payload: body,
        response: resp
      });
      throwToast('This API operation requires a Premium subscription!', 'error');
      return resp;
    }

    // 4. Perform database execution
    const modelKey = epSchema.path.split('/api/').pop()?.split('/')[0] || epSchema.id;
    
    if (method === 'GET') {
      const rows = simulatedDB[modelKey] || [];
      addTrafficLog({
        timestamp,
        method,
        endpoint,
        role: activeRole,
        status: 200,
        statusText: 'OK',
        response: rows
      });
      return rows;
    }

    if (method === 'POST') {
      // Create new ID
      const newId = Math.floor(Math.random() * 1000) + 100;
      const insertedRow = { id: newId, ...body };

      setSimulatedDB((prev) => ({
        ...prev,
        [modelKey]: [...(prev[modelKey] || []), insertedRow]
      }));

      addTrafficLog({
        timestamp,
        method,
        endpoint,
        role: activeRole,
        status: 200,
        statusText: 'OK (ROW CREATED)',
        payload: body,
        response: { id: newId, status: 'Stored in relational DB table.' }
      });

      return { id: newId, success: true };
    }

    return { success: true };
  };

  // Form submission dispatcher from SPA UI Components
  const handleFormSubmit = (component: UIComponent, pageUrl: string) => {
    const compInputs = formValues[component.id] || {};
    
    if (!component.apiEndpoint) {
      throwToast('UI Form component lists blank apiEndpoint target.', 'error');
      return;
    }

    // Trigger API routing simulation
    const result = triggerSimulatedCall('POST', component.apiEndpoint, compInputs);

    if (result && !result.error) {
      throwToast(`Form submitted! Saved to ${component.apiEndpoint}`);
      // Clean inputs
      setFormValues((prev) => ({
        ...prev,
        [component.id]: {}
      }));
    }
  };

  // Locate current active page config
  const currentPage = schema.ui.pages.find((p) => p.url === activePageUrl);

  // Core authorization evaluator for active UI screen
  const evalUIAccess = (page: UIPage): { authorized: boolean; reason?: 'RBAC' | 'PREMIUM' } => {
    if (page.requiredRole && page.requiredRole !== activeRole) {
      return { authorized: false, reason: 'RBAC' };
    }
    if (page.isGatedByPremium && activePlan === 'free') {
      return { authorized: false, reason: 'PREMIUM' };
    }
    return { authorized: true };
  };

  const renderComponentWidgets = (comp: UIComponent) => {
    // Determine database table lookup key
    const modelKey = comp.apiEndpoint?.split('/api/').pop()?.split('/')[0] || '';
    const dynamicRows = simulatedDB[modelKey] || [];

    switch (comp.type) {
      case 'stats':
        return (
          <div key={comp.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4" id={`sim-comp-${comp.id}`}>
            {dynamicRows.length > 0 && typeof dynamicRows[0] === 'object' && !Array.isArray(dynamicRows[0]) ? (
              Object.entries(dynamicRows[0] || {}).slice(0,3).map(([key, value]: any) => (
                <div key={key} className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="block text-xl font-bold text-slate-100 font-sans mt-1">{String(value)}</span>
                </div>
              ))
            ) : (
              [1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">STAT METRIC #{i}</span>
                  <span className="block text-xl font-bold text-slate-100 font-sans mt-0.5">
                    {i === 1 ? '184 Leads' : i === 2 ? '94%' : '$12,400'}
                  </span>
                </div>
              ))
            )}
          </div>
        );

      case 'chart':
        return (
          <div key={comp.id} className="bg-slate-900 border border-slate-800 p-4 rounded-lg mb-4" id={`sim-comp-${comp.id}`}>
            <span className="text-xs font-mono text-slate-400 block mb-2">{comp.label}</span>
            <div className="h-28 flex items-end gap-3 justify-center pt-2">
              {(dynamicRows.length > 0 ? dynamicRows : [
                { name: 'Jan', value: 30 },
                { name: 'Feb', value: 80 },
                { name: 'Mar', value: 45 },
                { name: 'Apr', value: 95 }
              ]).slice(0, 5).map((row: any, i: number) => {
                const val = typeof row === 'object' ? (row.value || row.dealValue || row.id || 50) : 50;
                const name = typeof row === 'object' ? (row.name || row.recipeName || row.itemName || `Row ${i}`) : `Item ${i}`;
                const heightPct = Math.min(Math.max((Number(val) / (row.dealValue ? 30000 : 100)) * 100, 15), 100);
                return (
                  <div key={i} className="flex flex-col items-center flex-1">
                    <div
                      className="w-full bg-indigo-500 hover:bg-indigo-400 rounded-t transition-all"
                      style={{ height: `${heightPct}%`, minHeight: '10px' }}
                    />
                    <span className="text-[8px] font-mono text-slate-500 mt-1 truncate max-w-full">{name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'table':
        const columns = comp.fields?.map(f => f.key) || 
                        (dynamicRows.length > 0 ? Object.keys(dynamicRows[0] || {}) : ['id', 'name', 'status']);
        return (
          <div key={comp.id} className="bg-slate-900 border border-slate-850 rounded-lg overflow-x-auto mb-4" id={`sim-comp-${comp.id}`}>
            <div className="p-3 bg-slate-950/60 border-b border-slate-850 flex items-center justify-between">
              <span className="text-xs font-sans font-medium text-slate-300">{comp.label}</span>
              <span className="text-[10px] font-mono text-indigo-400">API: {comp.apiEndpoint}</span>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/20 text-slate-400 border-b border-slate-850 font-mono text-[10px]">
                  {columns.slice(0,5).map((col) => (
                    <th key={col} className="p-3 uppercase font-medium">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-300">
                {dynamicRows.length > 0 ? (
                  dynamicRows.map((row: any, idx) => (
                    <tr key={row.id || idx} className="hover:bg-slate-950/40">
                      {columns.slice(0,5).map((col) => (
                        <td key={col} className="p-3 font-sans truncate max-w-xs">{String(row[col] ?? '')}</td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className="p-4 text-center text-slate-500 italic">No in-memory database records found. Submit a form to seed items.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        );

      case 'form':
        return (
          <div key={comp.id} className="bg-slate-900 border border-slate-800 p-4 rounded-lg mb-4" id={`sim-comp-${comp.id}`}>
            <span className="text-xs font-mono text-slate-400 block mb-3">{comp.label}</span>
            <div className="space-y-3">
              {comp.fields?.map((field) => (
                <div key={field.key}>
                  <label className="block text-[10px] font-sans text-slate-400 mb-1">{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      value={formValues[comp.id]?.[field.key] || ''}
                      onChange={(e) => setFormValues((prev) => ({
                        ...prev,
                        [comp.id]: { ...(prev[comp.id] || {}), [field.key]: e.target.value }
                      }))}
                      className="w-full text-xs px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-100"
                    >
                      <option value="">-- Choose Option --</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      placeholder={field.placeholder}
                      value={formValues[comp.id]?.[field.key] || ''}
                      onChange={(e) => setFormValues((prev) => ({
                        ...prev,
                        [comp.id]: { ...(prev[comp.id] || {}), [field.key]: e.target.value }
                      }))}
                      className="w-full text-xs px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={() => handleFormSubmit(comp, activePageUrl)}
                className="w-full text-xs font-medium py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded mt-4 transition-all flex items-center justify-center gap-1.5 active:translate-y-[1px]"
              >
                <Send className="w-3" />
                <span>Submit to Active Database</span>
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div key={comp.id} className="p-4 bg-slate-950/25 border border-slate-850 rounded mb-4 text-xs font-mono text-slate-500">
            [Rendering general widget Type: {comp.type} - Label: {comp.label}]
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="simulator-rendering-viewport">
      {/* Dynamic Toast Popup */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 p-3 rounded-lg shadow-xl font-sans text-xs flex items-center gap-2 border animate-fade-in ${
          toastMessage.type === 'success'
            ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
            : 'bg-red-950 border-red-500/50 text-red-300'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle className="w-4" /> : <AlertCircle className="w-4" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Control Panel Column */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between" id="simulator-control-bar">
        <div>
          <div className="flex items-center gap-3 mb-5 border-b border-slate-850 pb-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/30 text-indigo-400">
              <Shield className="w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 font-sans tracking-tight">Simulator Sandbox</h3>
              <p className="text-xs text-slate-400">Assuming roles & inspecting routing tables</p>
            </div>
          </div>

          {/* Active Role assumes */}
          <div className="mb-4">
            <label className="block text-[10px] font-mono text-slate-400 mb-2 uppercase">Simulate Role Identity</label>
            <div className="relative">
              <select
                id="active-role-assumes"
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100"
              >
                {schema.auth.roles.map((r) => (
                  <option key={r} value={r}>{r} (Authorized Role)</option>
                ))}
              </select>
              <Key className="w-3.5 h-3.5 absolute right-8 top-2.5 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Subscription Tier controller */}
          <div className="bg-slate-950 border border-slate-850 rounded-lg p-3.5 mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Subscription License</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                activePlan === 'premium' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' : 'bg-slate-800 text-slate-500'
              }`}>
                {activePlan}
              </span>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                type="button"
                id="btn-plan-free"
                onClick={() => setActivePlan('free')}
                className={`flex-1 py-1.5 text-xs font-medium rounded ${
                  activePlan === 'free' ? 'bg-slate-800 text-slate-100' : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                Standard (Free)
              </button>
              <button
                type="button"
                id="btn-plan-premium"
                onClick={() => setActivePlan('premium')}
                className={`flex-1 py-1.5 text-xs font-medium rounded flex items-center justify-center gap-1 ${
                  activePlan === 'premium' ? 'bg-indigo-600/30 text-indigo-400 border border-indigo-500/30' : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                <Sparkles className="w-3" />
                <span>Enterprise (Premium)</span>
              </button>
            </div>
          </div>

          {/* Database Inspector Tree */}
          <div className="border border-slate-850 rounded-lg p-3 bg-slate-950/40">
            <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Database className="w-3 text-slate-400" />
              <span>In-Memory DB Relational Inspect</span>
            </h4>
            
            <div className="space-y-2 mt-2">
              {schema.db.tables.map((table) => {
                const colCount = table.columns.length;
                const dbKey = table.name.toLowerCase();
                const recordCount = simulatedDB[dbKey]?.length ?? 0;
                return (
                  <div key={table.id} className="p-2 rounded bg-slate-900 border border-slate-850 flex items-center justify-between" id={`db-inspect-row-${table.id}`}>
                    <div>
                      <span className="text-xs font-bold font-sans text-slate-300 block">"{table.name}" Table</span>
                      <span className="text-[9px] font-mono text-slate-500">{colCount} schemas columns</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-400 font-bold">
                      {recordCount} rows
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Diagnostic database wiper */}
        <button
          onClick={initializeDatabase}
          type="button"
          id="btn-reseed-simulator"
          className="w-full py-2 bg-slate-950 hover:bg-slate-925 text-slate-400 text-xs font-mono border border-slate-850 rounded-lg mt-4 flex items-center justify-center gap-2 active:translate-y-[1px]"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Sync State / Re-seed Dataset</span>
        </button>
      </div>

      {/* Simulator Device Frame Column */}
      <div className="lg:col-span-8 flex flex-col gap-6" id="simulator-execution-panel">
        
        {/* Mock Browser Frame */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col" id="simulator-mock-device">
          
          {/* Browser Header Bar */}
          <div className="bg-slate-950 px-4 py-3 flex items-center gap-4 border-b border-slate-800">
            {/* Colored red/green circle dots */}
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>

            {/* Address bar displaying simulated Page routes */}
            <div className="flex-1 rounded bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1 text-xs font-mono truncate select-none flex items-center gap-2">
              <span className="text-slate-500 text-[10px]">https://user-active-service.dev</span>
              <span className="text-slate-300">{activePageUrl}</span>
            </div>

            {/* Simulated Subscription plan indicator badge */}
            <div className="text-[10px] font-mono bg-slate-900 border border-slate-800 text-slate-400 py-1 px-2.5 rounded-full flex items-center gap-1.5">
              <Shield className="w-3 text-indigo-400" />
              <span className="text-slate-300 capitalize">{activeRole}</span>
            </div>
          </div>

          {/* Browser SPA Top Navigation Tabs Gated by Schema */}
          <div className="bg-slate-950/40 px-4 border-b border-slate-850/60 flex items-center justify-between" id="spa-tab-nav-bar">
            <div className="flex overflow-x-auto flex-1 scrollbar-none">
              {schema.ui.pages.map((page) => {
                const isActive = activePageUrl === page.url;
                return (
                  <button
                    key={page.id}
                    id={`btn-nav-tab-${page.id}`}
                    onClick={() => setActivePageUrl(page.url)}
                    className={`py-2 px-3 text-xs font-sans font-medium transition-all border-b-2 shrink-0 ${
                      isActive
                        ? 'border-indigo-512 text-slate-100 bg-slate-900/50'
                        : 'border-transparent text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {page.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Browser Viewport Window (Active Page renderer) */}
          <div className="p-5 flex-1 min-h-[350px] bg-slate-950 text-slate-200 flex flex-col justify-between" id="active-screen-renderer">
            {currentPage ? (
              (() => {
                const access = evalUIAccess(currentPage);
                
                // --- Case 1: RBAC 403 Barrier ---
                if (!access.authorized && access.reason === 'RBAC') {
                  return (
                    <div className="text-center py-10 flex flex-col items-center justify-center min-h-[250px]" id="sim-restricted-rbac-state">
                      <div className="p-3 bg-red-950/50 border border-red-500/20 text-red-400 rounded-full mb-3 shadow-lg shadow-red-500/10">
                        <AlertCircle className="w-8 h-8" />
                      </div>
                      <h4 className="font-sans font-bold text-slate-200 text-sm">403 Access Forbidden</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1 mx-auto leading-relaxed">
                        This route URL limits accessibility exclusively to <span className="font-bold text-slate-400 font-mono">[{currentPage.requiredRole}]</span> credentials. Your active identity role is <span className="font-bold text-indigo-400 font-mono">[{activeRole}]</span>.
                      </p>
                      {/* Hint guidance */}
                      <div className="mt-4 p-2 bg-slate-900 border border-slate-800 rounded text-[10px] text-slate-400 max-w-xs font-mono">
                        Quick Fix: Toggle the role assumes selector on the left controls bar to matching permissions.
                      </div>
                    </div>
                  );
                }

                // --- Case 2: Premium Stripe Checkout upgrades barrier ---
                if (!access.authorized && access.reason === 'PREMIUM') {
                  return (
                    <div className="text-center py-10 flex flex-col items-center justify-center min-h-[250px]" id="sim-premium-lock-state">
                      <div className="p-3 bg-indigo-950/50 border border-indigo-505/20 text-indigo-400 rounded-full mb-3 shadow-lg shadow-indigo-500/10">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <h4 className="font-sans font-bold text-slate-200 text-sm">Premium Dynamic Feature Gate</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1 mx-auto leading-relaxed">
                        The requested page <span className="font-mono text-slate-400">{currentPage.url}</span> is locked under premium plan licenses.
                      </p>
                      
                      <button
                        onClick={() => {
                          setActivePlan('premium');
                          throwToast('Upgraded account plan to premium tier successfully!');
                        }}
                        type="button"
                        id="btn-sim-upgrade-sub"
                        className="mt-5 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 font-medium text-white text-xs font-sans rounded-lg flex items-center gap-1.5 shadow-lg shadow-indigo-500/10 active:translate-y-[1px] transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Simulate Stripe Checkout Payment ($49/mo)</span>
                      </button>
                    </div>
                  );
                }

                // --- Case 3: Fully authorized visual frame ---
                return (
                  <div className="flex-1 flex flex-col" id={`rendered-layout-${currentPage.layout}`}>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
                      <h3 className="text-md font-sans font-bold text-slate-100">{currentPage.title}</h3>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-900/50 px-2 py-0.5 rounded capitalize border border-slate-850">
                        Layout: {currentPage.layout}
                      </span>
                    </div>

                    <div className="flex-1">
                      {currentPage.components.map((comp) => renderComponentWidgets(comp))}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center py-10 text-slate-600 italic">No page loaded. Select a navigation tab above.</div>
            )}
          </div>
        </div>

        {/* Live Traffic Inspector Console log */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4" id="api-terminal-logs-window">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2 mb-3">
            <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Terminal className="w-3 text-indigo-400" />
              <span>Scrollable API Request traffic logger</span>
            </h4>
            <span className="text-[9px] font-mono text-slate-500">REAL-TIME SANDBOX INSPECTOR</span>
          </div>

          <div className="font-mono text-[10px] space-y-1 max-h-[120px] overflow-y-auto" id="terminal-pane">
            {trafficLogs.map((log, idx) => (
              <div key={idx} className="flex flex-wrap items-center justify-between py-1 border-b border-slate-900/40 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{log.timestamp}</span>
                  <span className={`font-bold ${
                    log.method === 'GET' ? 'text-teal-400' : 'text-amber-400'
                  }`}>{log.method}</span>
                  <span className="text-slate-300 font-bold">{log.endpoint}</span>
                  <span className="text-slate-600 text-[9px]">by {log.role}</span>
                </div>
                <div className="flex items-center gap-2">
                  {log.payload && (
                    <span className="text-slate-500 scale-90 truncate max-w-[120px]" title={JSON.stringify(log.payload)}>
                      Body: {JSON.stringify(log.payload)}
                    </span>
                  )}
                  <span className={`px-1 rounded text-[9px] font-bold ${
                    log.status === 200 || log.status === 201
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : log.status === 403
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {log.status} {log.statusText}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
