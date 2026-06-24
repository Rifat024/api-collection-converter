import type { AtaCollection } from '../../types/ata.types';
import type { PostmanCollection } from '../../types/postman.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { postmanToAta } from './postman-to-ata';
import { ataToPostman } from './ata-to-postman';

export class PostmanConverter extends BaseConverter<any> {
  toAta(input: any): ConvertResult<AtaCollection> {
    return postmanToAta(input, this.logger);
  }

  fromAta(collection: AtaCollection): ConvertResult<PostmanCollection> {
    return ataToPostman(collection, this.logger);
  }
}

export function createPostmanConverter(options?: ConvertOptions): PostmanConverter {
  return new PostmanConverter(options);
}
