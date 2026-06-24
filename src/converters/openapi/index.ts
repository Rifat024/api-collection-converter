import type { AtaCollection } from '../../types/ata.types';
import type { OpenApiSpec } from '../../types/openapi3.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { swaggerToAta } from '../swagger/swagger-to-ata';
import { ataToOpenApi } from './ata-to-openapi';

/**
 * OpenAPI 3.x converter.
 * toAta reuses the swagger converter (handles both 2.0 and 3.x).
 * fromAta produces OpenAPI 3.0.3 output.
 */
export class OpenApiConverter extends BaseConverter<any> {
  private swaggerUrl: string;

  constructor(options?: ConvertOptions & { swaggerUrl?: string }) {
    super(options);
    this.swaggerUrl = options?.swaggerUrl ?? '';
  }

  toAta(input: any): ConvertResult<AtaCollection> {
    return swaggerToAta(input, this.logger, this.swaggerUrl);
  }

  fromAta(collection: AtaCollection): ConvertResult<OpenApiSpec> {
    return ataToOpenApi(collection, this.logger);
  }
}

export function createOpenApiConverter(options?: ConvertOptions & { swaggerUrl?: string }): OpenApiConverter {
  return new OpenApiConverter(options);
}
