import type { AtaScripts } from '../types/ata.types';

/**
 * Normalise legacy postman.* SDK calls to pm.* equivalents
 * so the subsequent ata.* swap produces clean output.
 */
function normalizeLegacyScript(line: string): string {
  return line
    .replace(/postman\.setEnvironmentVariable\(([^)]+)\)/g, 'pm.environment.set($1)')
    .replace(/postman\.getEnvironmentVariable\(([^)]+)\)/g, 'pm.environment.get($1)')
    .replace(/postman\.clearEnvironmentVariable\(([^)]+)\)/g, 'pm.environment.unset($1)')
    .replace(/postman\.setGlobalVariable\(([^)]+)\)/g, 'pm.globals.set($1)')
    .replace(/postman\.getGlobalVariable\(([^)]+)\)/g, 'pm.globals.get($1)')
    .replace(/postman\.clearGlobalVariable\(([^)]+)\)/g, 'pm.globals.unset($1)')
    .replace(/postman\.getRequestHeader\(([^)]+)\)/g, 'pm.request.getHeader($1)')
    .replace(/postman\.getRequestBody\(\)/g, 'pm.request.body')
    .replace(/postman\.getResponseHeader\(([^)]+)\)/g, 'pm.response.headers.get($1)')
    .replace(/postman\.getResponseCookie\(([^)]+)\)/g, 'pm.cookies.get($1)');
}

/**
 * Convert Postman event array → ATA scripts object ({ pre, post }).
 */
export function convertPostmanScriptToAtaScript(eventArray: unknown): AtaScripts | null {
  if (!Array.isArray(eventArray)) return null;

  const script: Record<string, string> = {};
  for (const event of eventArray) {
    const rawLines: string[] = event?.script?.exec ?? [];
    const normalizedLines = rawLines.map((line: string) => normalizeLegacyScript(line));
    const converted = normalizedLines
      .map((line: string) => line.replace(/\b(pm|postman)\./g, 'ata.'))
      .join('\n');

    if (event.listen === 'prerequest') {
      script['pre'] = converted;
    } else {
      script['post'] = converted;
    }
  }
  return Object.keys(script).length > 0 ? (script as AtaScripts) : null;
}

/**
 * Convert ATA scripts object → Postman event array.
 */
export function convertAtaScriptToPostmanScript(
  scriptObj: AtaScripts | null | undefined,
): unknown[] {
  if (!scriptObj || typeof scriptObj !== 'object') return [];

  const events: unknown[] = [];
  const ataRegex = /\bata\./g;

  if (scriptObj.pre) {
    events.push({
      listen: 'prerequest',
      script: {
        exec: scriptObj.pre.split('\n').map((line) => line.replace(ataRegex, 'pm.')),
        type: 'text/javascript',
        packages: {},
      },
    });
  }

  if (scriptObj.post) {
    events.push({
      listen: 'test',
      script: {
        exec: scriptObj.post.split('\n').map((line) => line.replace(ataRegex, 'pm.')),
        type: 'text/javascript',
        packages: {},
      },
    });
  }

  return events;
}
