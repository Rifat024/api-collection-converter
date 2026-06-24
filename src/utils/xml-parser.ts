/**
 * Minimal XML parser for WSDL files.
 * Uses fast-xml-parser if available, otherwise throws a helpful error.
 */

function tryLoadFxp(): { XMLParser: new (opts?: unknown) => { parse(xml: string): unknown } } | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('fast-xml-parser');
  } catch {
    return null;
  }
}

let _fxp: { XMLParser: new (opts?: unknown) => { parse(xml: string): unknown } } | null | undefined;

function getFxp() {
  if (_fxp === undefined) {
    _fxp = tryLoadFxp();
  }
  return _fxp;
}

export function parseXml(input: string): unknown {
  const fxp = getFxp();
  if (fxp) {
    const parser = new fxp.XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      removeNSPrefix: true,
    });
    return parser.parse(input);
  }
  throw new Error(
    'fast-xml-parser is required to parse XML/WSDL files. Install it with: npm install fast-xml-parser',
  );
}

export function isXmlParserAvailable(): boolean {
  return getFxp() !== null;
}
