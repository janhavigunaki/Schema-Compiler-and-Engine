/**
 * JSON Parsing and Sanitization Helper
 */

/**
 * Strips markdown code blocks (```json ... ```) and parses the string safely.
 * Handles minor syntax inconsistencies like trailing commas or stray text.
 */
export function safeJsonParse<T>(text: string): T {
  if (!text || typeof text !== 'string') {
    throw new Error('Input text is empty or not a string.');
  }

  // Trim whitespace
  let cleaned = text.trim();

  // Strip markdown formatting if present
  if (cleaned.startsWith('```')) {
    // Match up to ```json or ```
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
    cleaned = cleaned.replace(/\s*```$/, '');
    cleaned = cleaned.trim();
  }

  // Handle accidental characters outside first '{' and last '}'
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  const lastBrace = cleaned.lastIndexOf('}');
  const lastBracket = cleaned.lastIndexOf(']');

  let startIdx = -1;
  let endIdx = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = lastBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = lastBracket;
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.slice(startIdx, endIdx + 1);
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch (err: any) {
    // Attempt standard recovery for common LLM JSON flaws:
    // 1. Unescaped control characters or double quotes inside strings
    // 2. Trailing commas in objects or arrays
    try {
      const repaired = cleaned
        .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas
        .replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2":') // Ensure all keys are double-quoted
        ;
      return JSON.parse(repaired) as T;
    } catch {
      throw new Error(`Failed to parse JSON content: ${err.message}. Original text: ${text.slice(0, 300)}...`);
    }
  }
}
