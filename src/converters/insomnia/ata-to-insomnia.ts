import type { AtaCollection } from '../../types/ata.types';
import type { InsomniaExport } from '../../types/insomnia.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { generateId } from '../../id';

export function ataToInsomnia(collection: AtaCollection, logger: Logger): ConvertResult<InsomniaExport> {
  try {
    const resources: any[] = [];

    const workspaceId = `wrk_${generateId().replace(/-/g, '').slice(0, 16)}`;
    resources.push({
      _id: workspaceId,
      _type: 'workspace',
      parentId: null,
      name: collection.itemName || 'Exported Collection',
      description: '',
    });

    // Top-level requests
    if (collection.requests?.length) {
      for (const req of collection.requests) {
        resources.push(buildInsomniaRequest(req, workspaceId));
      }
    }

    // Folders
    if (collection.folders?.length) {
      for (const folder of collection.folders) {
        buildInsomniaFolder(folder, workspaceId, resources);
      }
    }

    const result: InsomniaExport = {
      _type: 'export',
      __export_format: 4,
      __export_date: new Date().toISOString(),
      __export_source: 'api-collection-converter',
      resources,
    };

    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function buildInsomniaFolder(folder: any, parentId: string, resources: any[]): void {
  const folderId = `fld_${generateId().replace(/-/g, '').slice(0, 16)}`;
  resources.push({
    _id: folderId,
    _type: 'request_group',
    parentId,
    name: folder.itemName || 'Unnamed Folder',
    description: '',
  });

  if (folder.requests?.length) {
    for (const req of folder.requests) {
      resources.push(buildInsomniaRequest(req, folderId));
    }
  }

  if (folder.folders?.length) {
    for (const sub of folder.folders) {
      buildInsomniaFolder(sub, folderId, resources);
    }
  }
}

function buildInsomniaRequest(req: any, parentId: string): any {
  const rd = req.requestData || {};
  return {
    _id: `req_${generateId().replace(/-/g, '').slice(0, 16)}`,
    _type: 'request',
    parentId,
    name: req.itemName || 'Unnamed Request',
    url: rd.reqApiUrl || '',
    method: rd.reqMethod || 'GET',
    headers: (rd.reqHeaders || [])
      .filter((h: any) => h.enabled !== false)
      .map((h: any) => ({ name: h.key, value: h.value })),
    parameters: (rd.reqParams || [])
      .filter((p: any) => p.enabled !== false)
      .map((p: any) => ({ name: p.key, value: p.value })),
    body: rd.reqBody?.reqData
      ? {
          mimeType: rd.reqBody.reqFormat === 'json' ? 'application/json' : 'text/plain',
          text: rd.reqBody.reqData,
        }
      : undefined,
  };
}
