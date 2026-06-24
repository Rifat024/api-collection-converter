import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { graphqlToAta } from './graphql-to-ata';

export class GraphQLConverter extends BaseConverter<any> {
  private endpoint?: string;

  constructor(options?: ConvertOptions & { endpoint?: string }) {
    super(options);
    this.endpoint = options?.endpoint;
  }

  toAta(input: any): ConvertResult<AtaCollection> {
    return graphqlToAta(input, this.logger, this.endpoint);
  }

  fromAta(_collection: AtaCollection): ConvertResult<any> {
    return {
      success: false,
      error: 'Export to GraphQL introspection format is not supported',
    };
  }
}

export function createGraphQLConverter(options?: ConvertOptions & { endpoint?: string }): GraphQLConverter {
  return new GraphQLConverter(options);
}
