import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { ramlToAta } from './raml-to-ata';

export class RamlConverter extends BaseConverter<string | object> {
  toAta(input: string | object): ConvertResult<AtaCollection> {
    return ramlToAta(input, this.logger);
  }

  fromAta(_collection: AtaCollection): ConvertResult<any> {
    return {
      success: false,
      error: 'Export to RAML format is not yet supported',
    };
  }
}

export function createRamlConverter(options?: ConvertOptions): RamlConverter {
  return new RamlConverter(options);
}
