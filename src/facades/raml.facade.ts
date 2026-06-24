import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const raml = {
  toAta(ramlInput: string | object, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('raml', options);
    return converter.toAta(ramlInput);
  },
  toPostman(ramlInput: string | object, options?: ConvertOptions): ConvertResult {
    return convert('raml', 'postman', ramlInput, options);
  },
  toSwagger(ramlInput: string | object, options?: ConvertOptions): ConvertResult {
    return convert('raml', 'swagger', ramlInput, options);
  },
};
