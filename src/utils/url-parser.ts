export interface UrlParts {
  protocol: string;
  host: string[];
  port: string;
  path: string[];
}

export function parseParts(raw: string): UrlParts {
  let s = raw.trim();
  if (!s) return blank();

  let protocol = '';
  const m = s.match(/^([a-z]+):\/\//i);
  if (m) {
    protocol = m[1].toLowerCase();
    s = s.slice(m[0].length);
  }

  // strip fragment
  const hash = s.indexOf('#');
  if (hash !== -1) s = s.slice(0, hash);

  // split authority vs path
  let authority = s;
  let pathStr = '';
  const slash = s.indexOf('/');
  if (slash !== -1) {
    authority = s.slice(0, slash);
    pathStr = s.slice(slash);
  }

  // host[:port]
  let port = '';
  let hostRaw = authority;

  const isVar = /^\{\{.*\}\}$/.test(hostRaw);
  const isIPv6 = hostRaw.startsWith('[') && hostRaw.endsWith(']');

  if (!isVar && !isIPv6) {
    const colon = hostRaw.lastIndexOf(':');
    if (colon > -1) {
      const maybePort = hostRaw.slice(colon + 1);
      if (/^\d+$/.test(maybePort)) {
        port = maybePort;
        hostRaw = hostRaw.slice(0, colon);
      }
    }
  }

  const host = splitHost(hostRaw);
  const path = splitPath(pathStr);

  return { protocol, host, port, path };
}

export function splitHost(h: string): string[] {
  const t = h.trim();
  if (!t) return [];
  if (/^\{\{.*\}\}$/.test(t)) return [t];
  if (t.startsWith('[') && t.endsWith(']')) return [t];
  return t.split('.').filter(Boolean);
}

export function splitPath(p: string): string[] {
  if (!p) return [];
  return p.split('/').filter(Boolean);
}

function blank(): UrlParts {
  return { protocol: '', host: [], port: '', path: [] };
}

/**
 * Build a Postman-style URL object from a raw URL string.
 */
export function mapUrl(input: string): Record<string, unknown> {
  const raw = String(input || '');
  const parts = parseParts(raw);
  const url: Record<string, unknown> = { raw };
  if (parts.protocol) url.protocol = parts.protocol;
  if (parts.host.length) url.host = parts.host;
  if (parts.path.length) url.path = parts.path;
  if (parts.port) url.port = parts.port;
  return url;
}
