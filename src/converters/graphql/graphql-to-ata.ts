import type { AtaCollection, AtaRequest, AtaFolder } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';

/**
 * Convert a GraphQL introspection JSON to ATA collection.
 * Creates folders for queries, mutations, and subscriptions.
 */
export function graphqlToAta(input: any, logger: Logger, endpoint?: string): ConvertResult<AtaCollection> {
  try {
    const schema = input?.data?.__schema || input?.__schema;
    if (!schema) {
      return { success: false, error: 'Invalid GraphQL introspection: missing __schema' };
    }

    const variables: any[] = [];
    if (endpoint) {
      variables.push({
        _id: generateId(),
        variableName: 'graphqlEndpoint',
        currentVal: endpoint,
        initVal: endpoint,
        isActive: true,
        variableType: VAR_TYPE.DEFAULT,
      });
    }

    const typeMap = new Map<string, any>();
    for (const t of schema.types || []) {
      typeMap.set(t.name, t);
    }

    const folders: AtaFolder[] = [];

    // Queries
    if (schema.queryType?.name) {
      const queryType = typeMap.get(schema.queryType.name);
      if (queryType?.fields?.length) {
        folders.push({
          itemName: 'Queries',
          itemCategory: ITEM_CATEGORY.FOLDER,
          requests: queryType.fields.map((f: any) => buildGraphQLRequest(f, 'query', endpoint)),
        });
      }
    }

    // Mutations
    if (schema.mutationType?.name) {
      const mutationType = typeMap.get(schema.mutationType.name);
      if (mutationType?.fields?.length) {
        folders.push({
          itemName: 'Mutations',
          itemCategory: ITEM_CATEGORY.FOLDER,
          requests: mutationType.fields.map((f: any) => buildGraphQLRequest(f, 'mutation', endpoint)),
        });
      }
    }

    // Subscriptions
    if (schema.subscriptionType?.name) {
      const subType = typeMap.get(schema.subscriptionType.name);
      if (subType?.fields?.length) {
        folders.push({
          itemName: 'Subscriptions',
          itemCategory: ITEM_CATEGORY.FOLDER,
          requests: subType.fields.map((f: any) => buildGraphQLRequest(f, 'subscription', endpoint)),
        });
      }
    }

    const collection: AtaCollection = {
      itemName: 'GraphQL Import',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      folders,
      requests: [],
      variables,
    };

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function buildGraphQLRequest(field: any, operationType: string, endpoint?: string): AtaRequest {
  const args = (field.args || [])
    .map((a: any) => `$${a.name}: ${formatTypeRef(a.type)}`)
    .join(', ');

  const argPass = (field.args || [])
    .map((a: any) => `${a.name}: $${a.name}`)
    .join(', ');

  const query = [
    `${operationType}${args ? ` (${args})` : ''} {`,
    `  ${field.name}${argPass ? `(${argPass})` : ''} {`,
    `    __typename`,
    `  }`,
    `}`,
  ].join('\n');

  const variablesObj: Record<string, unknown> = {};
  for (const arg of field.args || []) {
    variablesObj[arg.name] = guessDefaultForType(arg.type);
  }

  const body = JSON.stringify({ query, variables: variablesObj }, null, 2);

  return {
    itemName: field.name,
    itemCategory: ITEM_CATEGORY.REQUEST,
    reqApiUrl: endpoint || '{{graphqlEndpoint}}',
    requestData: {
      reqMethod: 'POST',
      reqApiUrl: endpoint || '{{graphqlEndpoint}}',
      reqBody: { reqData: body, reqFormat: 'json', reqType: 'raw' },
      reqHeaders: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
      reqParams: [],
      reqScripts: null,
    },
  };
}

function formatTypeRef(typeRef: any): string {
  if (!typeRef) return 'String';
  if (typeRef.kind === 'NON_NULL') return `${formatTypeRef(typeRef.ofType)}!`;
  if (typeRef.kind === 'LIST') return `[${formatTypeRef(typeRef.ofType)}]`;
  return typeRef.name || 'String';
}

function guessDefaultForType(typeRef: any): unknown {
  const name = unwrapTypeName(typeRef);
  switch (name) {
    case 'Int':
    case 'Float':
      return 0;
    case 'Boolean':
      return false;
    case 'ID':
    case 'String':
    default:
      return '';
  }
}

function unwrapTypeName(typeRef: any): string {
  if (!typeRef) return 'String';
  if (typeRef.name) return typeRef.name;
  if (typeRef.ofType) return unwrapTypeName(typeRef.ofType);
  return 'String';
}
