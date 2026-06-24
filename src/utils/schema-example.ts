/**
 * Build example values from JSON Schema / OpenAPI / Swagger schema objects.
 */

export function resolveSchemaRef(root: Record<string, unknown>, ref: string): unknown {
  if (!ref || typeof ref !== 'string') return null;
  const parts = ref.split('/');
  const name = parts[parts.length - 1];
  if (ref.startsWith('#/components/schemas/')) {
    return (root as any)?.components?.schemas?.[name] ?? null;
  }
  if (ref.startsWith('#/definitions/')) {
    return (root as any)?.definitions?.[name] ?? null;
  }
  return null;
}

export function buildExampleFromSchema(
  schema: any,
  root: Record<string, unknown>,
  seen = new Set<string>(),
  depth = 0,
): unknown {
  if (!schema || depth > 10) return null;

  if (schema.example !== undefined) return schema.example;
  if (schema['x-example'] !== undefined) return schema['x-example'];
  if (schema.default !== undefined) return schema.default;

  if (schema.$ref) {
    if (seen.has(schema.$ref)) return null;
    seen.add(schema.$ref);
    const target = resolveSchemaRef(root, schema.$ref);
    return buildExampleFromSchema(target, root, seen, depth + 1);
  }

  if (Array.isArray(schema.allOf) && schema.allOf.length) {
    let merged: Record<string, unknown> = {};
    for (const part of schema.allOf) {
      const ex = buildExampleFromSchema(part, root, seen, depth + 1);
      if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
        merged = { ...merged, ...(ex as Record<string, unknown>) };
      }
    }
    return Object.keys(merged).length ? merged : guessExampleByType(schema);
  }

  const pick = (schema.oneOf && schema.oneOf[0]) || (schema.anyOf && schema.anyOf[0]);
  if (pick) {
    return buildExampleFromSchema(pick, root, seen, depth + 1);
  }

  // Object
  if (schema.type === 'object' || schema.properties) {
    const obj: Record<string, unknown> = {};
    const props = schema.properties || {};
    for (const key of Object.keys(props)) {
      const val = buildExampleFromSchema(props[key], root, seen, depth + 1);
      obj[key] = val !== undefined ? val : guessExampleByType(props[key]);
    }
    return obj;
  }

  // Array
  if (schema.type === 'array' || schema.items) {
    const itemEx = buildExampleFromSchema(schema.items, root, seen, depth + 1);
    return [itemEx !== undefined ? itemEx : guessExampleByType(schema.items)];
  }

  return guessExampleByType(schema);
}

export function guessExampleByType(sch: any): unknown {
  if (!sch) return null;
  if (sch.example !== undefined) return sch.example;
  if (sch.default !== undefined) return sch.default;
  if (Array.isArray(sch.enum) && sch.enum.length) return sch.enum[0];

  switch (sch.type) {
    case 'string':
      if (sch.format === 'date-time' || sch.format === 'date') return '2025-01-01T00:00:00Z';
      if (sch.format === 'uuid') return '00000000-0000-0000-0000-000000000000';
      return 'string';
    case 'integer':
    case 'number':
      return 0;
    case 'boolean':
      return false;
    case 'object':
      return {};
    case 'array':
      return [];
    default:
      return null;
  }
}
