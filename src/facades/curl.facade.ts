import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const curl = {
  toAta(curlInput: string | string[], options?: ConvertOptions): ConvertResult {
    const converter = getConverter('curl', options);
    return converter.toAta(curlInput);
  },
  toPostman(curlInput: string | string[], options?: ConvertOptions): ConvertResult {
    return convert('curl', 'postman', curlInput, options);
  },
  toSwagger(curlInput: string | string[], options?: ConvertOptions): ConvertResult {
    return convert('curl', 'swagger', curlInput, options);
  },
  toOpenApi(curlInput: string | string[], options?: ConvertOptions): ConvertResult {
    return convert('curl', 'openapi', curlInput, options);
  },
};
