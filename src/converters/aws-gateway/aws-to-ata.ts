import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';

export function awsGatewayToAta(
  apiDetails: any,
  resources: any[],
  baseUrl: string,
  logger: Logger,
): ConvertResult<AtaCollection> {
  try {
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
      itemName: apiDetails?.name || 'AWS API Gateway',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      requests: [],
      variables,
    };

    for (const resource of resources) {
      if (!resource.resourceMethods) continue;

      const path = resource.path || '/';

      for (const method of Object.keys(resource.resourceMethods)) {
        const methodData = resource.resourceMethods[method];
        const requestUrl = `{{baseUrl}}${path}`;

        const headers: any[] = [];
        const params: any[] = [];
        const pathParams: any[] = [];

        // Path parameters
        const matches = path.match(/\{([^}]+)\}/g);
        if (matches) {
          for (const param of matches) {
            const paramName = param.replace(/[{}]/g, '');
            pathParams.push({
              key: paramName,
              value: `{{${paramName}}}`,
              enabled: true,
              description: `Path parameter: ${paramName}`,
            });
            if (!variables.some((v) => v.variableName === paramName)) {
              variables.push({
                _id: generateId(),
                variableName: paramName,
                currentVal: '',
                initVal: '',
                isActive: true,
                variableType: VAR_TYPE.DEFAULT,
              });
            }
          }
        }

        // Query/header params from requestParameters
        if (methodData?.requestParameters) {
          for (const paramKey of Object.keys(methodData.requestParameters)) {
            if (paramKey.startsWith('method.request.querystring.')) {
              const paramName = paramKey.replace('method.request.querystring.', '');
              params.push({
                key: paramName,
                value: `{{${paramName}}}`,
                enabled: methodData.requestParameters[paramKey],
                description: `Query parameter: ${paramName}`,
              });
              if (!variables.some((v) => v.variableName === paramName)) {
                variables.push({
                  _id: generateId(),
                  variableName: paramName,
                  currentVal: '',
                  initVal: '',
                  isActive: true,
                  variableType: VAR_TYPE.DEFAULT,
                });
              }
            } else if (paramKey.startsWith('method.request.header.')) {
              const headerName = paramKey.replace('method.request.header.', '');
              if (!['Content-Type', 'Accept', 'Authorization'].includes(headerName)) {
                headers.push({
                  key: headerName,
                  value: `{{${headerName}}}`,
                  enabled: methodData.requestParameters[paramKey],
                  description: `Header parameter: ${headerName}`,
                });
                if (!variables.some((v) => v.variableName === headerName)) {
                  variables.push({
                    _id: generateId(),
                    variableName: headerName,
                    currentVal: '',
                    initVal: '',
                    isActive: true,
                    variableType: VAR_TYPE.DEFAULT,
                  });
                }
              }
            }
          }
        }

        // API key
        if (methodData?.apiKeyRequired) {
          headers.push({
            key: 'x-api-key',
            value: '{{x-api-key}}',
            enabled: true,
            description: 'API Key for authentication',
          });
          if (!variables.some((v) => v.variableName === 'x-api-key')) {
            variables.push({
              _id: generateId(),
              variableName: 'x-api-key',
              currentVal: '',
              initVal: '',
              isActive: true,
              variableType: VAR_TYPE.DEFAULT,
            });
          }
        }

        // Authorization
        if (methodData?.authorizationType && methodData.authorizationType !== 'NONE') {
          if (['AWS_IAM', 'COGNITO_USER_POOLS'].includes(methodData.authorizationType)) {
            headers.push({
              key: 'Authorization',
              value: '{{Authorization}}',
              enabled: true,
              description: `${methodData.authorizationType} Authentication`,
            });
            if (!variables.some((v) => v.variableName === 'Authorization')) {
              variables.push({
                _id: generateId(),
                variableName: 'Authorization',
                currentVal: '',
                initVal: '',
                isActive: true,
                variableType: VAR_TYPE.DEFAULT,
              });
            }
          }
        }

        // Request body for POST/PUT/PATCH
        let reqBody = { reqData: '', reqFormat: 'json', reqType: 'raw' };
        if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
          reqBody.reqData = JSON.stringify({}, null, 2);
        }

        collection.requests!.push({
          itemName: `${method} ${path}`,
          itemCategory: ITEM_CATEGORY.REQUEST,
          reqApiUrl: requestUrl,
          requestData: {
            reqMethod: method.toUpperCase(),
            reqApiUrl: requestUrl,
            reqBody,
            reqHeaders: headers,
            reqParams: params,
            reqVariables: pathParams,
            reqScripts: null,
          },
        });
      }
    }

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
