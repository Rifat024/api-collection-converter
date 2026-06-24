import type { AtaCollection } from '../../types/ata.types';
import type { HarLog } from '../../types/har.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { harToAta } from './har-to-ata';
import { ataToHar } from './ata-to-har';

export class HarConverter extends BaseConverter<any> {
  toAta(input: any): ConvertResult<AtaCollection> {
    return harToAta(input, this.logger);
  }

  fromAta(collection: AtaCollection): ConvertResult<HarLog> {
    return ataToHar(collection, this.logger);
  }
}

export function createHarConverter(options?: ConvertOptions): HarConverter {
  return new HarConverter(options);
}
