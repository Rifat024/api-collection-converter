import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const swagger = {
  toAta(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('swagger', options);
    return converter.toAta(swaggerJson);
  },
  toPostman(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('swagger', 'postman', swaggerJson, options);
  },
  toOpenApi(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('swagger', 'openapi', swaggerJson, options);
  },
  toCurl(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('swagger', 'curl', swaggerJson, options);
  },
  toHar(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('swagger', 'har', swaggerJson, options);
  },
  toInsomnia(swaggerJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('swagger', 'insomnia', swaggerJson, options);
  },
};
