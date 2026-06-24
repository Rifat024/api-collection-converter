import type { AtaCollection, AtaRequest } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';

/**
 * Parse one or more cURL commands (separated by newlines) into ATA format.
 */
export function curlToAta(input: string | string[], logger: Logger): ConvertResult<AtaCollection> {
  try {
    const commands = Array.isArray(input) ? input : splitCurlCommands(input);
    const requests: AtaRequest[] = [];

    for (const cmd of commands) {
      const parsed = parseCurlCommand(cmd.trim());
      if (!parsed) continue;

      const headers = parsed.headers.map((h) => ({
        key: h.key,
        value: h.value,
        enabled: true,
      }));

      requests.push({
        itemName: `${parsed.method} ${new URL(parsed.url).pathname}`,
        itemCategory: ITEM_CATEGORY.REQUEST,
        reqApiUrl: parsed.url,
        requestData: {
          reqMethod: parsed.method,
          reqApiUrl: parsed.url,
          reqBody: {
            reqData: parsed.data || '',
            reqFormat: 'json',
            reqType: 'raw',
          },
          reqHeaders: headers,
          reqParams: [],
          reqScripts: null,
        },
      });
    }

    const collection: AtaCollection = {
      itemName: 'cURL Import',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      requests,
      variables: [],
    };

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function splitCurlCommands(input: string): string[] {
  // Join line continuations (backslash + newline)
  const joined = input.replace(/\\\s*\n/g, ' ');
  // Split on lines that start with "curl "
  const cmds = joined.split(/\n/).filter((line) => line.trim().startsWith('curl '));
  return cmds.length ? cmds : [joined.trim()];
}

interface ParsedCurl {
  url: string;
  method: string;
  headers: { key: string; value: string }[];
  data?: string;
}

function parseCurlCommand(cmd: string): ParsedCurl | null {
  if (!cmd) return null;

  let url = '';
  let method = 'GET';
  const headers: { key: string; value: string }[] = [];
  let data: string | undefined;

  const tokens = tokenize(cmd);

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];

    if (t === 'curl') continue;

    if (t === '-X' || t === '--request') {
      method = (tokens[++i] || 'GET').toUpperCase();
      continue;
    }

    if (t === '-H' || t === '--header') {
      const headerStr = tokens[++i] || '';
      const colonIdx = headerStr.indexOf(':');
      if (colonIdx > 0) {
        headers.push({
          key: headerStr.slice(0, colonIdx).trim(),
          value: headerStr.slice(colonIdx + 1).trim(),
        });
      }
      continue;
    }

    if (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') {
      data = tokens[++i] || '';
      if (!method || method === 'GET') method = 'POST';
      continue;
    }

    if (t === '-u' || t === '--user') {
      const creds = tokens[++i] || '';
      headers.push({ key: 'Authorization', value: `Basic ${btoa(creds)}` });
      continue;
    }

    if (t === '-k' || t === '--insecure' || t === '--compressed') continue;

    // If it looks like a URL
    if (!t.startsWith('-') && (t.startsWith('http') || t.startsWith('\''))) {
      url = t.replace(/^['"]|['"]$/g, '');
    }
  }

  if (!url) return null;

  return { url, method, headers, data };
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    // skip whitespace
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;

    if (s[i] === "'" || s[i] === '"') {
      const quote = s[i];
      i++;
      let token = '';
      while (i < s.length && s[i] !== quote) {
        if (s[i] === '\\' && i + 1 < s.length) {
          token += s[++i];
        } else {
          token += s[i];
        }
        i++;
      }
      i++; // skip closing quote
      tokens.push(token);
    } else {
      let token = '';
      while (i < s.length && !/\s/.test(s[i])) {
        token += s[i];
        i++;
      }
      tokens.push(token);
    }
  }

  return tokens;
}
