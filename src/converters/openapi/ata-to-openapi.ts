import type { AtaCollection } from '../../types/ata.types';
import type { OpenApiSpec } from '../../types/openapi3.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';

export function ataToOpenApi(collection: AtaCollection, logger: Logger): ConvertResult<OpenApiSpec> {
  try {
    const spec: any = {
      openapi: '3.0.3',
      info: {
        title: collection.itemName || 'Converted OpenAPI',
        version: '1.0.0',
      },
      paths: {},
      components: { schemas: {} },
    };

    const allRequests = collectAllRequests(collection);

    for (const request of allRequests) {
      const rd = request.requestData;
      if (!rd) continue;

      const path = extractPath(rd.reqApiUrl || '/');
      const method = (rd.reqMethod || 'GET').toLowerCase();

      if (!spec.paths[path]) spec.paths[path] = {};

      const operation: any = {
        summary: request.itemName || '',
        parameters: [],
        responses: { '200': { description: 'Successful response' } },
      };

      // Headers
      if (rd.reqHeaders?.length) {
        for (const h of rd.reqHeaders) {
          if (h.enabled !== false && h.key) {
            operation.parameters.push({
              name: h.key,
              in: 'header',
              required: true,
              schema: { type: 'string' },
            });
          }
        }
      }

      // Path params
      const pathParamMatches = path.match(/\{([^}]+)\}/g);
      if (pathParamMatches) {
        for (const p of pathParamMatches) {
          const name = p.replace(/[{}]/g, '');
          operation.parameters.push({
            name,
            in: 'path',
            required: true,
            schema: { type: 'string' },
          });
        }
      }

      // Query params
      if (rd.reqParams?.length) {
        for (const p of rd.reqParams) {
          operation.parameters.push({
            name: p.key,
            in: 'query',
            required: false,
            schema: { type: 'string' },
          });
        }
      }

      // Request body
      if (rd.reqBody?.reqData && ['post', 'put', 'patch'].includes(method)) {
        let schema: any = { type: 'object' };
        try {
          const parsed = JSON.parse(rd.reqBody.reqData);
          const props: any = {};
          for (const key of Object.keys(parsed)) {
            props[key] = { type: typeof parsed[key] === 'string' ? 'string' : typeof parsed[key] };
          }
          if (Object.keys(props).length) {
            schema = { type: 'object', properties: props };
          }
        } catch {
          // non-JSON body
        }

        operation.requestBody = {
          content: {
            'application/json': { schema },
          },
        };
      }

      if (!operation.parameters.length) delete operation.parameters;
      spec.paths[path][method] = operation;
    }

    return { success: true, data: spec };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function collectAllRequests(collection: AtaCollection): any[] {
  const requests: any[] = [];
  if (collection.requests) requests.push(...collection.requests);
  if (collection.folders) {
    for (const folder of collection.folders) {
      collectFromFolder(folder, requests);
    }
  }
  return requests;
}

function collectFromFolder(folder: any, out: any[]): void {
  if (folder.requests) out.push(...folder.requests);
  if (folder.folders) {
    for (const sub of folder.folders) collectFromFolder(sub, out);
  }
}

function extractPath(url: string): string {
  // Strip {{baseUrl}} and protocol/host
  let p = url.replace(/\{\{[^}]*\}\}/g, '');
  p = p.replace(/^https?:\/\/[^/]+/, '');
  // Strip query string
  const q = p.indexOf('?');
  if (q !== -1) p = p.slice(0, q);
  if (!p.startsWith('/')) p = '/' + p;
  return p || '/';
}
