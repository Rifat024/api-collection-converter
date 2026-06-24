import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const insomnia = {
  toAta(insomniaJson: unknown, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('insomnia', options);
    return converter.toAta(insomniaJson);
  },
  toPostman(insomniaJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('insomnia', 'postman', insomniaJson, options);
  },
  toSwagger(insomniaJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('insomnia', 'swagger', insomniaJson, options);
  },
  toCurl(insomniaJson: unknown, options?: ConvertOptions): ConvertResult {
    return convert('insomnia', 'curl', insomniaJson, options);
  },
};
