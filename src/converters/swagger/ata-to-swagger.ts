import type { AtaCollection } from '../../types/ata.types';
import type { SwaggerSpec } from '../../types/swagger.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';

export function ataToSwagger(collection: AtaCollection, logger: Logger): ConvertResult<SwaggerSpec> {
  try {
    const swaggerJson: any = {
      swagger: '2.0',
      info: {
        title: collection.itemName || 'Converted Swagger',
        version: '1.0.0',
      },
      paths: {},
      definitions: {},
    };

    if (collection.requests) {
      for (const request of collection.requests) {
        addRequestToSwagger(swaggerJson, request, logger);
      }
    }

    if (collection.folders) {
      for (const folder of collection.folders) {
        processFolderForSwagger(swaggerJson, folder, logger);
      }
    }

    return { success: true, data: swaggerJson };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function processFolderForSwagger(swaggerJson: any, folder: any, logger: Logger): void {
  if (folder.requests) {
    for (const request of folder.requests) {
      addRequestToSwagger(swaggerJson, request, logger);
    }
  }
  if (folder.folders) {
    for (const subFolder of folder.folders) {
      processFolderForSwagger(swaggerJson, subFolder, logger);
    }
  }
}

function addRequestToSwagger(swaggerJson: any, request: any, logger: Logger): void {
  const path = convertPathToSwaggerFormat(request.requestData?.reqApiUrl || '/');
  const method = (request.requestData?.reqMethod || 'GET').toLowerCase();

  if (!swaggerJson.paths[path]) {
    swaggerJson.paths[path] = {};
  }

  swaggerJson.paths[path][method] = mapToSwaggerOperation(request, logger);
}

function convertPathToSwaggerFormat(url: string): string {
  return url.replace(/\{([^}]+)\}/g, '{$1}');
}

function mapToSwaggerOperation(item: any, logger: Logger): any {
  return {
    summary: item.itemName || '',
    description: '',
    operationId: `${item.itemName}.${(item.requestData?.reqMethod || 'get').toLowerCase()}`,
    consumes: ['application/json'],
    produces: ['application/json'],
    parameters: mapParameters(item.requestData, logger),
    responses: {
      '200': { description: 'Successful response' },
    },
  };
}

function mapParameters(requestData: any, logger: Logger): any[] {
  const parameters: any[] = [];

  const headers = extractHeaders(requestData?.reqHeaders);
  for (const header of headers) {
    parameters.push({
      name: header.key,
      in: 'header',
      required: true,
      type: 'string',
      description: header.description || `${header.key} for authentication`,
    });
  }

  if (requestData?.reqApiUrl) {
    const pathParams = requestData.reqApiUrl.match(/\{([^}]+)\}/g);
    if (pathParams) {
      for (const param of pathParams) {
        const paramName = param.replace(/[{}]/g, '');
        if (!headers.some((h: any) => h.key === paramName)) {
          parameters.push({ name: paramName, in: 'path', required: true, type: 'string' });
        }
      }
    }
  }

  if (requestData?.reqBody?.reqData) {
    let bodySchema: any = {};
    try {
      const parsed = JSON.parse(requestData.reqBody.reqData);
      bodySchema = generateSwaggerProperties(parsed);
    } catch {
      logger.debug('Invalid JSON in reqBody.reqData. Defaulting to object schema.');
    }

    parameters.push({
      name: 'body',
      in: 'body',
      required: true,
      schema:
        bodySchema && Object.keys(bodySchema).length > 0
          ? { type: 'object', properties: bodySchema }
          : { type: 'object' },
    });
  }

  return parameters;
}

function extractHeaders(headers: any[] = []): any[] {
  return headers.filter((h: any) => h.enabled && h.key && h.value);
}

function generateSwaggerProperties(jsonObj: any): any {
  const properties: Record<string, any> = {};
  for (const key of Object.keys(jsonObj)) {
    properties[key] = {
      type: typeof jsonObj[key] === 'string' ? 'string' : typeof jsonObj[key],
    };
  }
  return properties;
}
