import type { AtaCollection } from '../../types/ata.types';
import type { InsomniaExport } from '../../types/insomnia.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { insomniaToAta } from './insomnia-to-ata';
import { ataToInsomnia } from './ata-to-insomnia';

export class InsomniaConverter extends BaseConverter<any> {
  toAta(input: any): ConvertResult<AtaCollection> {
    return insomniaToAta(input, this.logger);
  }

  fromAta(collection: AtaCollection): ConvertResult<InsomniaExport> {
    return ataToInsomnia(collection, this.logger);
  }
}

export function createInsomniaConverter(options?: ConvertOptions): InsomniaConverter {
  return new InsomniaConverter(options);
}
