import type { AtaCollection, AtaRequest } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';
import { parseYaml } from '../../utils/yaml-parser';

export function ramlToAta(input: string | object, logger: Logger): ConvertResult<AtaCollection> {
  try {
    let raml: any;
    if (typeof input === 'string') {
      // Strip #%RAML header line if present
      const yamlContent = input.replace(/^#%RAML\s+[\d.]+\s*\n/, '');
      raml = parseYaml(yamlContent);
    } else {
      raml = input;
    }

    if (!raml || typeof raml !== 'object') {
      return { success: false, error: 'Invalid RAML input' };
    }

    const variables: any[] = [];
    if (raml.baseUri) {
      variables.push({
        _id: generateId(),
        variableName: 'baseUrl',
        currentVal: raml.baseUri,
        initVal: raml.baseUri,
        isActive: true,
        variableType: VAR_TYPE.DEFAULT,
      });
    }

    const requests: AtaRequest[] = [];
    processResources(raml, '', requests, logger);

    const collection: AtaCollection = {
      itemName: raml.title || 'RAML Import',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      requests,
      variables,
    };

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];

function processResources(obj: any, parentPath: string, requests: AtaRequest[], logger: Logger): void {
  for (const key of Object.keys(obj)) {
    if (key.startsWith('/')) {
      const fullPath = parentPath + key;
      const resource = obj[key];

      // Process methods on this resource
      for (const method of HTTP_METHODS) {
        if (resource[method]) {
          const methodDetails = resource[method];
          const headers = Object.entries(methodDetails.headers || {}).map(([name, def]: [string, any]) => ({
            key: name,
            value: def?.example || `{{${name}}}`,
            enabled: true,
          }));

          const params = Object.entries(methodDetails.queryParameters || {}).map(
            ([name, def]: [string, any]) => ({
              key: name,
              value: def?.example || `{{${name}}}`,
              enabled: true,
            }),
          );

          let reqData = '';
          if (methodDetails.body) {
            const mimeTypes = Object.keys(methodDetails.body);
            const firstBody = methodDetails.body[mimeTypes[0]];
            if (firstBody?.example) reqData = firstBody.example;
          }

          requests.push({
            itemName: methodDetails.description || `${method.toUpperCase()} ${fullPath}`,
            itemCategory: ITEM_CATEGORY.REQUEST,
            reqApiUrl: `{{baseUrl}}${fullPath}`,
            requestData: {
              reqMethod: method.toUpperCase(),
              reqApiUrl: `{{baseUrl}}${fullPath}`,
              reqBody: { reqData, reqFormat: 'json', reqType: 'raw' },
              reqHeaders: headers,
              reqParams: params,
              reqScripts: null,
            },
          });
        }
      }

      // Recurse into nested resources
      processResources(resource, fullPath, requests, logger);
    }
  }
}
