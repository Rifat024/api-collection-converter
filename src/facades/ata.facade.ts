import type { AtaCollection } from '../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import { convert } from '../converters/registry';

export const ata = {
  toPostman(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'postman', collection, options);
  },
  toSwagger(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'swagger', collection, options);
  },
  toOpenApi(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'openapi', collection, options);
  },
  toCurl(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'curl', collection, options);
  },
  toHar(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'har', collection, options);
  },
  toInsomnia(collection: AtaCollection, options?: ConvertOptions): ConvertResult {
    return convert('ata', 'insomnia', collection, options);
  },
};
