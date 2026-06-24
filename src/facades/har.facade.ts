import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const har = {
  toAta(harJson: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('har', options);
    return converter.toAta(harJson);
  },
  toPostman(harJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('har', 'postman', harJson, options);
  },
  toSwagger(harJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('har', 'swagger', harJson, options);
  },
  toCurl(harJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('har', 'curl', harJson, options);
  },
};
