import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { curlToAta } from './curl-to-ata';
import { ataToCurl } from './ata-to-curl';

export class CurlConverter extends BaseConverter<string | string[]> {
  toAta(input: string | string[]): ConvertResult<AtaCollection> {
    return curlToAta(input, this.logger);
  }

  fromAta(collection: AtaCollection): ConvertResult<string[]> {
    return ataToCurl(collection, this.logger);
  }
}

export function createCurlConverter(options?: ConvertOptions): CurlConverter {
  return new CurlConverter(options);
}
