import type { AtaCollection } from '../../types/ata.types';
import type { HarLog } from '../../types/har.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';

export function ataToHar(collection: AtaCollection, logger: Logger): ConvertResult<HarLog> {
  try {
    const entries: any[] = [];
    const allRequests = collectAllRequests(collection);

    for (const req of allRequests) {
      const rd = req.requestData;
      if (!rd) continue;

      const headers = (rd.reqHeaders || [])
        .filter((h: any) => h.enabled !== false)
        .map((h: any) => ({ name: h.key, value: h.value }));

      const queryString = (rd.reqParams || [])
        .filter((p: any) => p.enabled !== false)
        .map((p: any) => ({ name: p.key, value: p.value }));

      const entry: any = {
        request: {
          method: rd.reqMethod || 'GET',
          url: rd.reqApiUrl || '',
          httpVersion: 'HTTP/1.1',
          headers,
          queryString,
          cookies: [],
        },
        response: {
          status: 200,
          statusText: 'OK',
          httpVersion: 'HTTP/1.1',
          headers: [],
          content: { size: 0, mimeType: 'application/json' },
          cookies: [],
        },
        startedDateTime: new Date().toISOString(),
        time: 0,
      };

      if (rd.reqBody?.reqData) {
        entry.request.postData = {
          mimeType: 'application/json',
          text: rd.reqBody.reqData,
        };
      }

      entries.push(entry);
    }

    const har: HarLog = {
      log: {
        version: '1.2',
        creator: { name: 'api-collection-converter', version: '1.0.0' },
        entries,
      },
    };

    return { success: true, data: har };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function collectAllRequests(collection: AtaCollection): any[] {
  const requests: any[] = [];
  if (collection.requests) requests.push(...collection.requests);
  if (collection.folders) {
    for (const folder of collection.folders) collectFromFolder(folder, requests);
  }
  return requests;
}

function collectFromFolder(folder: any, out: any[]): void {
  if (folder.requests) out.push(...folder.requests);
  if (folder.folders) {
    for (const sub of folder.folders) collectFromFolder(sub, out);
  }
}
