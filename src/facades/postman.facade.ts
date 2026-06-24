import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const postman = {
  toAta(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('postman', options);
    return converter.toAta(postmanJson);
  },
  toSwagger(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('postman', 'swagger', postmanJson, options);
  },
  toOpenApi(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('postman', 'openapi', postmanJson, options);
  },
  toCurl(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('postman', 'curl', postmanJson, options);
  },
  toHar(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('postman', 'har', postmanJson, options);
  },
  toInsomnia(postmanJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('postman', 'insomnia', postmanJson, options);
  },
};
