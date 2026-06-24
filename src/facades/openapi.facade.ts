import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const openapi = {
  toAta(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('openapi', options);
    return converter.toAta(openapiJson);
  },
  toPostman(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('openapi', 'postman', openapiJson, options);
  },
  toSwagger(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('openapi', 'swagger', openapiJson, options);
  },
  toCurl(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('openapi', 'curl', openapiJson, options);
  },
  toHar(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('openapi', 'har', openapiJson, options);
  },
  toInsomnia(openapiJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('openapi', 'insomnia', openapiJson, options);
  },
};
