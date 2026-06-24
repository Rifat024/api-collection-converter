/**
 * Minimal YAML parser for RAML / Insomnia YAML files.
 * Uses js-yaml if available, otherwise throws a helpful error.
 */

function tryLoadJsYaml(): { load: (input: string) => unknown } | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('js-yaml');
  } catch {
    return null;
  }
}

let _jsYaml: { load: (input: string) => unknown } | null | undefined;

function getJsYaml(): { load: (input: string) => unknown } | null {
  if (_jsYaml === undefined) {
    _jsYaml = tryLoadJsYaml();
  }
  return _jsYaml;
}

export function parseYaml(input: string): unknown {
  const jsYaml = getJsYaml();
  if (jsYaml) {
    return jsYaml.load(input);
  }
  throw new Error(
    'js-yaml is required to parse YAML files. Install it with: npm install js-yaml',
  );
}

export function isYamlAvailable(): boolean {
  return getJsYaml() !== null;
}
