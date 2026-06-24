import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { getConverter } from '../converters/registry';
import { convert } from '../converters/registry';

export const awsGateway = {
  toAta(
    input: { apiDetails: unknown; resources: unknown[]; baseUrl: string },
    options?: ConvertOptions,
  ): ConvertResult {
    const converter = getConverter('awsGateway', options);
    return converter.toAta(input);
  },
  toPostman(
    input: { apiDetails: unknown; resources: unknown[]; baseUrl: string },
    options?: ConvertOptions,
  ): ConvertResult {
    return convert('awsGateway', 'postman', input, options);
  },
  toSwagger(
    input: { apiDetails: unknown; resources: unknown[]; baseUrl: string },
    options?: ConvertOptions,
  ): ConvertResult {
    return convert('awsGateway', 'swagger', input, options);
  },
};
