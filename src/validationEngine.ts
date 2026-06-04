import { CompiledSchema, ValidationReport, ValidationError } from './types';

/**
 * Validates a generated compiled schema against structural and cross-layer rules.
 */
export function validateSchema(schema: CompiledSchema): ValidationReport {
  const errors: ValidationError[] = [];

  // 1. Core Existence Checks
  if (!schema) {
    errors.push({
      layer: 'CROSS-LAYER',
      severity: 'error',
      code: 'MISSING_SCHEMA',
      message: 'The schema object is completely blank.',
    });
    return { isValid: false, errors };
  }

  const { ui, api, db, auth } = schema;

  if (!ui || !Array.isArray(ui.pages)) {
    errors.push({
      layer: 'UI',
      severity: 'error',
      code: 'UI_INVALID_STRUCTURE',
      message: 'UI Schema is missing or does not contain a pages array.',
    });
  }

  if (!api || !Array.isArray(api.endpoints)) {
    errors.push({
      layer: 'API',
      severity: 'error',
      code: 'API_INVALID_STRUCTURE',
      message: 'API Schema is missing or does not contain an endpoints array.',
    });
  }

  if (!db || !Array.isArray(db.tables)) {
    errors.push({
      layer: 'DB',
      severity: 'error',
      code: 'DB_INVALID_STRUCTURE',
      message: 'Database Schema is missing or does not contain a tables array.',
    });
  }

  if (!auth || !Array.isArray(auth.roles)) {
    errors.push({
      layer: 'AUTH',
      severity: 'error',
      code: 'AUTH_INVALID_STRUCTURE',
      message: 'Auth Schema is missing, or is missing roles list.',
    });
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  // Set up collections for cross-layer lookups
  const pageUrls = new Set<string>();
  const pageIds = new Set<string>();
  const roleNames = new Set<string>(auth.roles);
  const apiPaths = new Set<string>();
  const apiEndpointMap = new Map<string, string[]>(); // path -> methods
  const dbTableNames = new Set<string>();
  const dbTableColumnsMap = new Map<string, Set<string>>(); // tableName -> columns

  // Extract UI assets
  ui.pages.forEach((page) => {
    if (page.url) pageUrls.add(page.url);
    if (page.id) pageIds.add(page.id);
  });

  // Extract API assets
  api.endpoints.forEach((ep) => {
    if (ep.path) {
      apiPaths.add(ep.path);
      const methods = apiEndpointMap.get(ep.path) || [];
      methods.push(ep.method);
      apiEndpointMap.set(ep.path, methods);
    }
  });

  // Extract Database assets
  db.tables.forEach((table) => {
    if (table.name) {
      dbTableNames.add(table.name);
      const cols = new Set<string>();
      if (Array.isArray(table.columns)) {
        table.columns.forEach((c) => {
          if (c.name) cols.add(c.name);
        });
      }
      dbTableColumnsMap.set(table.name, cols);
    }
  });

  // --- UI LAYER CHECKS ---
  ui.pages.forEach((page, pIdx) => {
    if (!page.id) {
      errors.push({
        layer: 'UI',
        severity: 'error',
        code: 'UI_PAGE_MISSING_ID',
        message: `Page at index ${pIdx} is missing an 'id'.`,
        path: `ui.pages[${pIdx}]`,
      });
    }
    if (!page.title) {
      errors.push({
        layer: 'UI',
        severity: 'warning',
        code: 'UI_PAGE_MISSING_TITLE',
        message: `Page '${page.id || pIdx}' is missing a 'title'.`,
        path: `ui.pages[${pIdx}].title`,
      });
    }
    if (!page.url || !page.url.startsWith('/')) {
      errors.push({
        layer: 'UI',
        severity: 'error',
        code: 'UI_PAGE_INVALID_URL',
        message: `Page '${page.id || page.title || pIdx}' has invalid or missing url (must start with '/').`,
        path: `ui.pages[${pIdx}].url`,
      });
    }

    // Role references validation
    if (page.requiredRole && !roleNames.has(page.requiredRole)) {
      errors.push({
        layer: 'CROSS-LAYER',
        severity: 'error',
        code: 'UI_PAGE_ROLE_MISMATCH',
        message: `Page '${page.id}' references required role '${page.requiredRole}' not defined in Auth roles.`,
        path: `ui.pages[${pIdx}].requiredRole`,
      });
    }

    if (!Array.isArray(page.components) || page.components.length === 0) {
      // Allow minor pages to be empty, but log a warning
      errors.push({
        layer: 'UI',
        severity: 'warning',
        code: 'UI_PAGE_EMPTY',
        message: `Page '${page.id}' has no UI components.`,
        path: `ui.pages[${pIdx}].components`,
      });
    } else {
      page.components.forEach((comp, cIdx) => {
        if (!comp.id) {
          errors.push({
            layer: 'UI',
            severity: 'error',
            code: 'UI_COMP_MISSING_ID',
            message: `Component at index ${cIdx} on page '${page.id}' lacks an id.`,
            path: `ui.pages[${pIdx}].components[${cIdx}]`,
          });
        }
        if (!comp.type) {
          errors.push({
            layer: 'UI',
            severity: 'error',
            code: 'UI_COMP_MISSING_TYPE',
            message: `Component '${comp.id || cIdx}' on page '${page.id}' lists no structural type.`,
            path: `ui.pages[${pIdx}].components[${cIdx}].type`,
          });
        }

        // Cross-Layer UI -> API Validation
        if (comp.apiEndpoint) {
          const endpointNoParams = comp.apiEndpoint.split('?')[0];
          // Check for static context or matched API endpoint
          let matchFound = false;
          for (const path of apiPaths) {
            // Check literal match or basic parameterized match (e.g. /api/contacts/:id matches /api/contacts/123)
            const regexPath = path.replace(/:[a-zA-Z0-9_]+/g, '[a-zA-Z0-9_-]+');
            const testRegex = new RegExp(`^${regexPath}$`);
            if (testRegex.test(endpointNoParams) || endpointNoParams === path) {
              matchFound = true;
              break;
            }
          }

          if (!matchFound) {
            errors.push({
              layer: 'CROSS-LAYER',
              severity: 'error',
              code: 'UI_API_ENDPOINT_MISMATCH',
              message: `Component '${comp.id}' on page '${page.id}' calls apiEndpoint '${comp.apiEndpoint}' which does not map to any defined API Schema path.`,
              path: `ui.pages[${pIdx}].components[${cIdx}].apiEndpoint`,
            });
          }
        }
      });
    }
  });

  // --- API LAYER CHECKS ---
  api.endpoints.forEach((ep, eIdx) => {
    if (!ep.id) {
      errors.push({
        layer: 'API',
        severity: 'error',
        code: 'API_ENDPOINT_MISSING_ID',
        message: `API Endpoint at index ${eIdx} has no id.`,
        path: `api.endpoints[${eIdx}]`,
      });
    }
    if (!ep.path || !ep.path.startsWith('/')) {
      errors.push({
        layer: 'API',
        severity: 'error',
        code: 'API_PATH_INVALID',
        message: `API Endpoint '${ep.id || eIdx}' has missing or illegal path '${ep.path}'. Path must start with '/'.`,
        path: `api.endpoints[${eIdx}].path`,
      });
    }
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(ep.method)) {
      errors.push({
        layer: 'API',
        severity: 'error',
        code: 'API_METHOD_INVALID',
        message: `API Endpoint '${ep.id || eIdx}' specifies invalid HTTP method '${ep.method}'.`,
        path: `api.endpoints[${eIdx}].method`,
      });
    }

    // Role validation
    if (ep.requiredRole && !roleNames.has(ep.requiredRole)) {
      errors.push({
        layer: 'CROSS-LAYER',
        severity: 'error',
        code: 'API_ROLE_MISMATCH',
        message: `API Router '${ep.id}' lists security requiredRole '${ep.requiredRole}' which isn't registered in Auth roles.`,
        path: `api.endpoints[${eIdx}].requiredRole`,
      });
    }
  });

  // --- DATABASE LAYER CHECKS ---
  db.tables.forEach((table, tIdx) => {
    if (!table.name) {
      errors.push({
        layer: 'DB',
        severity: 'error',
        code: 'DB_TABLE_MISSING_NAME',
        message: `Database table at index ${tIdx} lacks a name.`,
        path: `db.tables[${tIdx}]`,
      });
    }

    const cols = table.columns || [];
    if (!Array.isArray(cols) || cols.length === 0) {
      errors.push({
        layer: 'DB',
        severity: 'error',
        code: 'DB_TABLE_EMPTY',
        message: `Table '${table.name || tIdx}' contains no columns.`,
        path: `db.tables[${tIdx}].columns`,
      });
    } else {
      let hasPK = false;
      cols.forEach((col, cIdx) => {
        if (!col.name) {
          errors.push({
            layer: 'DB',
            severity: 'error',
            code: 'DB_COL_MISSING_NAME',
            message: `Column at index ${cIdx} on table '${table.name}' has no name.`,
            path: `db.tables[${tIdx}].columns[${cIdx}]`,
          });
        }
        if (col.isPrimaryKey) {
          hasPK = true;
        }
      });
      if (!hasPK && table.name) {
        errors.push({
          layer: 'DB',
          severity: 'warning',
          code: 'DB_TABLE_NO_PK',
          message: `Table '${table.name}' contains no explicit Primary Key. Adhering to standards, it is recommended to set a column as isPrimaryKey: true.`,
          path: `db.tables[${tIdx}].columns`,
        });
      }
    }

    // Foreign Keys / Relations Checks
    const rels = table.relationships || [];
    rels.forEach((rel, rIdx) => {
      // Check related table existence
      if (!dbTableNames.has(rel.relatedTable)) {
        errors.push({
          layer: 'CROSS-LAYER',
          severity: 'error',
          code: 'DB_RELATION_TABLE_MISMATCH',
          message: `Table '${table.name}' lists relationship pointing to unknown table '${rel.relatedTable}'.`,
          path: `db.tables[${tIdx}].relationships[${rIdx}].relatedTable`,
        });
      } else {
        // Assert related columns exist
        const sourceColumns = dbTableColumnsMap.get(table.name);
        const targetColumns = dbTableColumnsMap.get(rel.relatedTable);

        if (sourceColumns && rel.column && !sourceColumns.has(rel.column)) {
          errors.push({
            layer: 'CROSS-LAYER',
            severity: 'error',
            code: 'DB_RELATION_COL_MISMATCH',
            message: `Table '${table.name}' relationship uses source column '${rel.column}' which does not exist in table columns.`,
            path: `db.tables[${tIdx}].relationships[${rIdx}].column`,
          });
        }

        if (targetColumns && rel.relatedColumn && !targetColumns.has(rel.relatedColumn)) {
          errors.push({
            layer: 'CROSS-LAYER',
            severity: 'error',
            code: 'DB_RELATION_TARGET_COL_MISMATCH',
            message: `Table '${table.name}' relationship points to target column '${rel.relatedColumn}' which does not exist in table '${rel.relatedTable}'.`,
            path: `db.tables[${tIdx}].relationships[${rIdx}].relatedColumn`,
          });
        }
      }
    });
  });

  // --- AUTH LAYER CHECKS ---
  auth.rules.forEach((rule, rIdx) => {
    if (!rule.role) {
      errors.push({
        layer: 'AUTH',
        severity: 'error',
        code: 'AUTH_RULE_MISSING_ROLE',
        message: `Auth rule at index ${rIdx} has no role specified.`,
        path: `auth.rules[${rIdx}]`,
      });
    } else if (!roleNames.has(rule.role)) {
      errors.push({
        layer: 'CROSS-LAYER',
        severity: 'error',
        code: 'AUTH_ROLE_RULE_MISMATCH',
        message: `Auth rules contain policy for role '${rule.role}' but it is not listed in registered Auth roles.`,
        path: `auth.rules[${rIdx}].role`,
      });
    }

    if (Array.isArray(rule.allowedPages)) {
      rule.allowedPages.forEach((pageUrl, uIdx) => {
        if (!pageUrls.has(pageUrl)) {
          errors.push({
            layer: 'CROSS-LAYER',
            severity: 'warning',
            code: 'AUTH_PAGE_URL_MISMATCH',
            message: `Auth rule for '${rule.role}' lists allowedPage URL '${pageUrl}' that does not correspond to any generated UI Page URL.`,
            path: `auth.rules[${rIdx}].allowedPages[${uIdx}]`,
          });
        }
      });
    }
  });

  // Premium gating checks
  if (auth.premiumGating && auth.premiumGating.enabled && Array.isArray(auth.premiumGating.featuresGated)) {
    auth.premiumGating.featuresGated.forEach((feat, fIdx) => {
      // It can be a page URL or an API endpoint route
      const isPageUrl = pageUrls.has(feat);
      const isApiPath = apiPaths.has(feat);
      if (!isPageUrl && !isApiPath) {
        errors.push({
          layer: 'CROSS-LAYER',
          severity: 'warning',
          code: 'AUTH_PREMIUM_GATE_MISMATCH',
          message: `Premium feature gate '${feat}' matches neither generated UI page URLs nor API path endpoints.`,
          path: `auth.premiumGating.featuresGated[${fIdx}]`,
        });
      }
    });
  }

  // Final check: Is there at least an error (severities 'error')?
  const hasErrors = errors.some((e) => e.severity === 'error');

  return {
    isValid: !hasErrors,
    errors,
  };
}

/**
 * Perform manual schema repairs on obvious inconsistencies to reduce reliance on LLM repair.
 */
export function selfRepairObviousIssues(schema: CompiledSchema, report: ValidationReport): { schema: CompiledSchema; modified: boolean } {
  let modified = false;
  const fixedSchema = JSON.parse(JSON.stringify(schema)) as CompiledSchema;

  // Let's automate obvious fixes
  report.errors.forEach((err) => {
    if (err.severity === 'warning') return;

    // Fix missing Auth roles mismatch
    if (err.code === 'UI_PAGE_ROLE_MISMATCH' || err.code === 'API_ROLE_MISMATCH' || err.code === 'AUTH_ROLE_RULE_MISMATCH') {
      const roleName = err.message.match(/'([^']+)'/)?.[1] || err.message.match(/role "([^"]+)"/)?.[1];
      if (roleName && !fixedSchema.auth.roles.includes(roleName)) {
        fixedSchema.auth.roles.push(roleName);
        modified = true;
      }
    }

    // Fix database relationship misaligned target columns or names
    if (err.code === 'DB_RELATION_COL_MISMATCH' && err.path) {
      // Find table and relationship index
      const match = err.path.match(/db\.tables\[(\d+)\]\.relationships\[(\d+)\]/);
      if (match) {
        const tIdx = parseInt(match[1]);
        const rIdx = parseInt(match[2]);
        const table = fixedSchema.db.tables[tIdx];
        const rel = table.relationships[rIdx];
        // If source column missing but table has an ID or columns, fallback column to table's first PK or primary column
        const firstCol = table.columns[0]?.name;
        if (firstCol && rel.column !== firstCol) {
          rel.column = firstCol;
          modified = true;
        }
      }
    }
  });

  return { schema: fixedSchema, modified };
}
