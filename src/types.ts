/**
 * Types representing the configured schemas and intermediate pipeline states
 */

export interface FunctionalFeature {
  name: string;
  description: string;
}

// Stage 1: Intent Extraction Data
export interface IntentData {
  appName: string;
  primaryGoals: string[];
  userStories: string[];
  actorRoles: {
    role: string;
    description: string;
  }[];
  features: FunctionalFeature[];
  hasPremiumPlan: boolean;
  premiumGatingRationale?: string;
  originalPrompt: string;
}

// Stage 2: System Design Data
export interface SystemDesignData {
  entities: {
    name: string;
    description: string;
    fields: { name: string; type: string; isRequired: boolean }[];
  }[];
  userFlows: {
    actor: string;
    flowSteps: string[];
  }[];
  accessPolicies: {
    role: string;
    canAccessEntities: string[];
    canExecuteActions: string[];
  }[];
}

// Stage 3 & 4: Detailed Schemas
export interface UIComponent {
  id: string;
  type: 'table' | 'form' | 'stats' | 'chart' | 'details' | 'button-group' | 'text-block';
  label: string;
  apiEndpoint?: string; // Links to API path
  fields?: {
    key: string;
    label: string;
    type: 'string' | 'number' | 'boolean' | 'date' | 'select' | 'textarea';
    placeholder?: string;
    options?: string[]; // For select type
  }[];
  actions?: {
    id: string;
    label: string;
    type: 'submit' | 'delete' | 'navigate' | 'modal' | 'trigger';
    targetPath?: string;
  }[];
}

export interface UIPage {
  id: string;
  title: string;
  url: string;
  requiredRole?: string; // Role required to access
  isGatedByPremium?: boolean;
  layout: 'list-view' | 'dashboard' | 'form-split' | 'grid' | 'single-card';
  components: UIComponent[];
}

export interface UISchema {
  pages: UIPage[];
}

export interface APIEndpoint {
  id: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  description: string;
  requiredRole?: string;
  gatedByPremium: boolean;
  parameters: {
    name: string;
    in: 'query' | 'path' | 'body';
    type: string;
    required: boolean;
    description?: string;
  }[];
  responseFields: {
    name: string;
    type: string;
    description?: string;
  }[];
  successMockData: Record<string, any> | Record<string, any>[];
}

export interface APISchema {
  endpoints: APIEndpoint[];
}

export interface DBColumn {
  name: string;
  type: 'INTEGER' | 'VARCHAR' | 'BOOLEAN' | 'DECIMAL' | 'DATE' | 'TIMESTAMP';
  isPrimaryKey: boolean;
  isNullable: boolean;
  defaultValue?: string;
}

export interface DBRelationship {
  type: 'one-to-many' | 'many-to-one' | 'one-to-one';
  column: string;
  relatedTable: string;
  relatedColumn: string;
}

export interface DBTable {
  id: string;
  name: string;
  columns: DBColumn[];
  relationships: DBRelationship[];
}

export interface DBSchema {
  tables: DBTable[];
}

export interface AuthRule {
  role: string;
  permissions: string[]; // e.g. ["create:contacts", "read:contacts", "all:analytics"]
  allowedPages: string[]; // UI Page URLs
}

export interface AuthSchema {
  roles: string[];
  rules: AuthRule[];
  premiumGating: {
    enabled: boolean;
    featuresGated: string[]; // List of API endpoints or UI Page URLs
  };
}

// Complete Compiled Schema
export interface CompiledSchema {
  ui: UISchema;
  api: APISchema;
  db: DBSchema;
  auth: AuthSchema;
}

// Validation Error Formats
export interface ValidationError {
  layer: 'UI' | 'API' | 'DB' | 'AUTH' | 'CROSS-LAYER';
  severity: 'error' | 'warning';
  code: string;
  message: string;
  path?: string; // Location of the error
}

export interface ValidationReport {
  isValid: boolean;
  errors: ValidationError[];
}

// Repair Trace Information
export interface RepairAttempt {
  timestamp: string;
  errorsToRepair: ValidationError[];
  promptSent: string;
  repairedParts: string[];
  outcome: 'success' | 'partial_success' | 'failure';
}

// Total Compile Results
export interface CompileResult {
  prompt: string;
  intent?: IntentData;
  systemDesign?: SystemDesignData;
  rawSchema?: CompiledSchema;
  finalSchema?: CompiledSchema;
  validationReport: ValidationReport;
  repairAttempts: RepairAttempt[];
  stats: {
    latencyMs: Record<string, number>;
    costEstimate: number; // Simulated API cost representation
    repairCycles: number;
    success: boolean;
  };
}

// Evaluation Dataset Formats
export interface BenchmarkItem {
  id: string;
  category: 'standard' | 'edge-case';
  subCategory: string;
  prompt: string;
  expectedBehavior: string;
}

export interface EvalRunResult {
  id: string;
  prompt: string;
  category: 'standard' | 'edge-case';
  success: boolean;
  latencies: Record<string, number>;
  totalLatency: number;
  repairCycles: number;
  errorCount: number;
  warningsCount: number;
  repairedAutomatically: boolean;
}

export interface EvaluationSummary {
  timestamp: string;
  totalRuns: number;
  successCount: number;
  successRate: number;
  avgLatencyMs: number;
  totalRepairCycles: number;
  avgRepairCycles: number;
  results: EvalRunResult[];
}
