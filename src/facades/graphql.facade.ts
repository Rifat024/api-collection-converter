import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const graphql = {
  toAta(introspection: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('graphql', options);
    return converter.toAta(introspection);
  },
  toPostman(introspection: unknown, options?: ConvertOptions): ConvertResult {
    return convert('graphql', 'postman', introspection, options);
  },
  toSwagger(introspection: unknown, options?: ConvertOptions): ConvertResult {
    return convert('graphql', 'swagger', introspection, options);
  },
};
