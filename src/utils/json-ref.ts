import type { Logger } from '../logger';
import { noopLogger } from '../logger';

/**
 * Resolve a JSON pointer (e.g., /components/schemas/User)
 */
export function resolveJsonPointer(obj: unknown, pointer: string): unknown {
  if (!pointer || pointer === '/') return obj;

  const parts = pointer.split('/').filter((p) => p !== '');
  let current: unknown = obj;

  for (const part of parts) {
    const decoded = part.replace(/~1/g, '/').replace(/~0/g, '~');
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[decoded];
  }

  return current;
}

/**
 * Dereference all internal $ref references within the same document.
 * Resolves references like #/components/responses/Success to their actual definitions.
 */
export function dereferenceLocalRefs(spec: unknown, logger: Logger = noopLogger): unknown {
  try {
    logger.debug('[dereferenceLocalRefs] Starting local reference dereferencing');

    const dereferencedSpec = JSON.parse(JSON.stringify(spec));
    const maxIterations = 10;
    let iteration = 0;
    let hasRefs = true;

    while (hasRefs && iteration < maxIterations) {
      iteration++;
      hasRefs = false;

      const dereferenceObject = (obj: unknown, root: unknown): void => {
        if (typeof obj !== 'object' || obj === null) return;

        if (Array.isArray(obj)) {
          obj.forEach((item) => dereferenceObject(item, root));
          return;
        }

        const record = obj as Record<string, unknown>;
        for (const key in record) {
          if (key === '$ref' && typeof record[key] === 'string') {
            const refPath = record[key] as string;

            if (refPath.startsWith('#')) {
              hasRefs = true;
              try {
                const resolvedValue = resolveJsonPointer(root, refPath.substring(1));
                if (resolvedValue !== undefined) {
                  const clonedValue = JSON.parse(JSON.stringify(resolvedValue));
                  delete record.$ref;
                  Object.assign(record, clonedValue);
                  logger.debug(`[dereferenceLocalRefs] Resolved reference: ${refPath}`);
                } else {
                  logger.warn(`[dereferenceLocalRefs] Could not resolve reference: ${refPath}`);
                }
              } catch (error) {
                logger.warn(
                  `[dereferenceLocalRefs] Error resolving reference ${refPath}: ${(error as Error).message}`,
                );
              }
            }
          } else {
            dereferenceObject(record[key], root);
          }
        }
      };

      dereferenceObject(dereferencedSpec, dereferencedSpec);
    }

    if (iteration >= maxIterations) {
      logger.warn('[dereferenceLocalRefs] Max iterations reached, some references may not be fully resolved');
    } else {
      logger.debug(`[dereferenceLocalRefs] All local references resolved in ${iteration} iteration(s)`);
    }

    return dereferencedSpec;
  } catch (error) {
    logger.error(`[dereferenceLocalRefs] Error: ${(error as Error).message}`);
    return spec;
  }
}
