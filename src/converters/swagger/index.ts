import type { AtaCollection } from '../../types/ata.types';
import type { SwaggerSpec } from '../../types/swagger.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { swaggerToAta } from './swagger-to-ata';
import { ataToSwagger } from './ata-to-swagger';

export class SwaggerConverter extends BaseConverter<any> {
  private swaggerUrl: string;

  constructor(options?: ConvertOptions & { swaggerUrl?: string }) {
    super(options);
    this.swaggerUrl = options?.swaggerUrl ?? '';
  }

  toAta(input: any): ConvertResult<AtaCollection> {
    return swaggerToAta(input, this.logger, this.swaggerUrl);
  }

  fromAta(collection: AtaCollection): ConvertResult<SwaggerSpec> {
    return ataToSwagger(collection, this.logger);
  }
}

export function createSwaggerConverter(options?: ConvertOptions & { swaggerUrl?: string }): SwaggerConverter {
  return new SwaggerConverter(options);
}
