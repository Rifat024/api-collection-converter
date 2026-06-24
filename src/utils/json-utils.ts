/**
 * Remove single-line and multi-line comments from a JSON-like string.
 */
export function removeCommentsFromJSON(input: string): string {
  const withoutSingle = input.replace(/\/\/.*$/gm, '');
  const withoutMulti = withoutSingle.replace(/\/\*[\s\S]*?\*\//gm, '');
  return withoutMulti.trim();
}

/**
 * Remove internal DB fields from an export object (deep clone + strip keys).
 */
export function prepareExportJson(obj: unknown): unknown {
  const keysToRemove = new Set([
    '_id',
    '__v',
    'project',
    'apiCollection',
    'folder',
    'request',
    'createdAt',
    'updatedAt',
    'expiryDate',
    'companyId',
    'createdBy',
  ]);

  return strip(obj);

  function strip(val: unknown): unknown {
    if (Array.isArray(val)) {
      return val
        .map((item) => (item != null ? strip(item) : undefined))
        .filter(
          (item) =>
            item !== undefined &&
            item !== null &&
            (typeof item !== 'object' || Object.keys(item as object).length > 0),
        );
    }

    if (val !== null && typeof val === 'object') {
      const record = val as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const key of Object.keys(record)) {
        if (keysToRemove.has(key)) continue;
        if (key === 'dataSets' || key === 'activeDataSet') {
          out[key] = record[key];
          continue;
        }
        const cleaned = record[key] !== undefined ? strip(record[key]) : undefined;
        if (
          cleaned !== undefined &&
          cleaned !== null &&
          (typeof cleaned !== 'object' || Object.keys(cleaned as object).length > 0)
        ) {
          out[key] = cleaned;
        }
      }
      return Object.keys(out).length > 0 ? out : undefined;
    }

    return val;
  }
}
