import type { AtaCollection, AtaRequest } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';
import { dereferenceLocalRefs } from '../../utils/json-ref';
import { buildExampleFromSchema } from '../../utils/schema-example';

export function swaggerToAta(
  swaggerJson: any,
  logger: Logger,
  swaggerUrl = '',
): ConvertResult<AtaCollection> {
  try {
    const deref: any = dereferenceLocalRefs(swaggerJson, logger);

    let baseUrl = '';
    if (deref.openapi) {
      baseUrl =
        deref.servers?.[0]?.url || (swaggerUrl ? swaggerUrl.split('/swagger')[0] : '');
    } else if (deref.swagger) {
      baseUrl = `${deref.schemes?.[0]}://${deref.host}${deref.basePath}`;
    }

    const variables: any[] = [];
    if (baseUrl) {
      variables.push({
        _id: generateId(),
        variableName: 'baseUrl',
        currentVal: baseUrl,
        initVal: baseUrl,
        isActive: true,
        variableType: VAR_TYPE.DEFAULT,
      });
    }

    const collection: AtaCollection = {
      itemName: swaggerJson?.info?.title || 'Swagger Import',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      requests: [],
      variables: [],
    };

    const warnings: string[] = [];

    if (deref.paths) {
      Object.entries(deref.paths).forEach(([path, methods]: [string, any]) => {
        Object.entries(methods).forEach(([method, details]: [string, any]) => {
          // Skip non-method keys like "parameters", "summary" etc.
          if (!['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(method)) return;

          const itemName = details.summary || path.split('/').pop();
          let requestUrl = `{{baseUrl}}${path}`;

          const headers: any[] = [];
          const params: any[] = [];

          if (details.parameters) {
            headers.push(
              ...details.parameters
                .filter((p: any) => p.in === 'header')
                .map((p: any) => ({
                  key: p.name,
                  value: `{{${p.name}}}`,
                  enabled: p?.disabled !== true,
                })),
            );
            params.push(
              ...details.parameters
                .filter((p: any) => p.in === 'query')
                .map((p: any) => ({
                  key: p.name,
                  value: `{{${p.name}}}`,
                  enabled: p?.disabled !== true,
                })),
            );
            const qString = details.parameters
              .filter((p: any) => p.in === 'query')
              .map((p: any) => `${p.name}=${p.name}`)
              .join('&');
            if (qString) requestUrl = `${requestUrl}?${qString}`;
          }

          // Security definitions
          const secDefs =
            deref.securityDefinitions || deref.components?.securitySchemes;
          if (secDefs) {
            Object.entries(secDefs).forEach(([, def]: [string, any]) => {
              if (def.name) {
                headers.push({ key: def.name, value: `{{${def.name}}}`, enabled: true });
                if (!variables.some((v) => v.variableName === def.name)) {
                  variables.push({
                    _id: generateId(),
                    variableName: def.name,
                    currentVal: def.name,
                    initVal: def.name,
                    isActive: true,
                    variableType: VAR_TYPE.DEFAULT,
                  });
                }
              }
            });
          }

          // Request body
          let reqBody = '{}';
          if (details.requestBody?.content) {
            const mediaType = Object.keys(details.requestBody.content)[0];
            const schema = details.requestBody.content[mediaType]?.schema;
            if (schema) {
              const example = buildExampleFromSchema(schema, deref);
              reqBody = JSON.stringify(example ?? {}, null, 2);
            }
          } else {
            const bodyParam = details.parameters?.find((p: any) => p.in === 'body');
            if (bodyParam?.schema) {
              const example = buildExampleFromSchema(bodyParam.schema, deref);
              reqBody = JSON.stringify(example ?? {}, null, 2);
            }
          }

          const request: AtaRequest = {
            itemName: itemName || `${method.toUpperCase()} ${path}`,
            itemCategory: ITEM_CATEGORY.REQUEST,
            reqApiUrl: requestUrl,
            requestData: {
              reqMethod: method.toUpperCase(),
              reqApiUrl: requestUrl,
              reqBody: { reqData: reqBody, reqFormat: 'json', reqType: 'raw' },
              reqScripts: null,
              reqHeaders: headers,
              reqParams: params,
            },
          };

          collection.requests!.push(request);
        });
      });
    }

    collection.variables = variables;

    return { success: true, data: collection, warnings: warnings.length ? warnings : undefined };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
