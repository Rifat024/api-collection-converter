import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { wsdlToAta } from './wsdl-to-ata';

export class WsdlConverter extends BaseConverter<string | object> {
  toAta(input: string | object): ConvertResult<AtaCollection> {
    return wsdlToAta(input, this.logger);
  }

  fromAta(_collection: AtaCollection): ConvertResult<any> {
    return {
      success: false,
      error: 'Export to WSDL format is not supported',
    };
  }
}

export function createWsdlConverter(options?: ConvertOptions): WsdlConverter {
  return new WsdlConverter(options);
}
