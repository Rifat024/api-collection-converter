import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const wsdl = {
  toAta(wsdlInput: string | object, options?: ConvertOptions): ConvertResult {
    const converter = getConverter('wsdl', options);
    return converter.toAta(wsdlInput);
  },
  toPostman(wsdlInput: string | object, options?: ConvertOptions): ConvertResult {
    return convert('wsdl', 'postman', wsdlInput, options);
  },
  toSwagger(wsdlInput: string | object, options?: ConvertOptions): ConvertResult {
    return convert('wsdl', 'swagger', wsdlInput, options);
  },
};
