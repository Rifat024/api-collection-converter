import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';

/**
 * Convert ATA collection to an array of cURL command strings.
 */
export function ataToCurl(collection: AtaCollection, logger: Logger): ConvertResult<string[]> {
  try {
    const commands: string[] = [];
    const allRequests = collectAllRequests(collection);

    for (const req of allRequests) {
      const rd = req.requestData;
      if (!rd?.reqApiUrl) continue;

      const parts = ['curl'];

      if (rd.reqMethod && rd.reqMethod !== 'GET') {
        parts.push(`-X ${rd.reqMethod}`);
      }

      parts.push(`'${rd.reqApiUrl}'`);

      if (rd.reqHeaders?.length) {
        for (const h of rd.reqHeaders) {
          if (h.enabled !== false && h.key) {
            parts.push(`-H '${h.key}: ${h.value}'`);
          }
        }
      }

      if (rd.reqBody?.reqData && rd.reqBody.reqData !== '{}' && rd.reqBody.reqData !== '') {
        parts.push(`-d '${rd.reqBody.reqData}'`);
      }

      commands.push(parts.join(' \\\n  '));
    }

    return { success: true, data: commands };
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
