import type { AtaCollection, AtaFolder, AtaRequest } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY } from '../../constants';

export function insomniaToAta(input: any, logger: Logger): ConvertResult<AtaCollection> {
  try {
    const resources: any[] = input?.resources || [];
    if (!resources.length) {
      return { success: false, error: 'Invalid Insomnia export: no resources found' };
    }

    // Find workspace
    const workspace = resources.find((r) => r._type === 'workspace');
    const workspaceName = workspace?.name || 'Insomnia Import';
    const workspaceId = workspace?._id || '';

    // Build parent-child map
    const childrenOf = new Map<string, any[]>();
    for (const r of resources) {
      const parentId = r.parentId || workspaceId;
      if (!childrenOf.has(parentId)) childrenOf.set(parentId, []);
      childrenOf.get(parentId)!.push(r);
    }

    // Build collection
    const collection: AtaCollection = {
      itemName: workspaceName,
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      folders: [],
      requests: [],
      variables: [],
    };

    // Process children of workspace
    const workspaceChildren = childrenOf.get(workspaceId) || [];
    for (const child of workspaceChildren) {
      if (child._type === 'request_group') {
        collection.folders!.push(buildFolder(child, childrenOf));
      } else if (child._type === 'request') {
        collection.requests!.push(buildRequest(child));
      }
    }

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function buildFolder(group: any, childrenOf: Map<string, any[]>): AtaFolder {
  const folder: AtaFolder = {
    itemName: group.name || 'Unnamed Folder',
    itemCategory: ITEM_CATEGORY.FOLDER,
    folders: [],
    requests: [],
  };

  const children = childrenOf.get(group._id) || [];
  for (const child of children) {
    if (child._type === 'request_group') {
      folder.folders!.push(buildFolder(child, childrenOf));
    } else if (child._type === 'request') {
      folder.requests!.push(buildRequest(child));
    }
  }

  return folder;
}

function buildRequest(res: any): AtaRequest {
  const headers = (res.headers || []).map((h: any) => ({
    key: h.name,
    value: h.value,
    enabled: h.disabled !== true,
  }));

  const params = (res.parameters || []).map((p: any) => ({
    key: p.name,
    value: p.value,
    enabled: p.disabled !== true,
  }));

  let reqData = '';
  if (res.body?.text) {
    reqData = res.body.text;
  } else if (res.body?.params?.length) {
    const pairs = res.body.params.map((p: any) => [p.name, p.value || '']);
    reqData = new URLSearchParams(pairs).toString();
  }

  const reqType = res.body?.mimeType?.includes('form') ? 'urlencoded' : 'raw';
  const reqFormat = res.body?.mimeType?.includes('json') ? 'json' : 'text';

  return {
    itemName: res.name || 'Unnamed Request',
    itemCategory: ITEM_CATEGORY.REQUEST,
    reqApiUrl: res.url || '',
    requestData: {
      reqMethod: (res.method || 'GET').toUpperCase(),
      reqApiUrl: res.url || '',
      reqBody: { reqData, reqFormat, reqType },
      reqHeaders: headers,
      reqParams: params,
      reqScripts: null,
    },
  };
}
