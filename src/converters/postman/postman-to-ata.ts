import type { AtaCollection, AtaRequest, AtaExample, AtaFolder, AtaScripts } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';
import { convertPostmanScriptToAtaScript } from '../../utils/script-converter';

export function postmanToAta(postmanJson: any, logger: Logger): ConvertResult<AtaCollection> {
  try {
    const auth = postmanJson?.auth ?? null;
    const variables: any[] = [];

    if (postmanJson?.variable?.length) {
      for (const v of postmanJson.variable) {
        variables.push({
          _id: generateId(),
          variableName: v?.key,
          currentVal: v?.value,
          initVal: v?.value,
          isActive: v?.enabled ?? true,
          variableType: VAR_TYPE.DEFAULT,
        });
      }
    }

    const collection: AtaCollection = {
      itemName: postmanJson.info?.name || 'Unnamed Collection',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      folders: [],
      auth,
      scripts: convertPostmanScriptToAtaScript(postmanJson?.event),
      variables,
    };

    const warnings: string[] = [];

    if (postmanJson.item) {
      for (const folder of postmanJson.item) {
        if (folder.item) {
          const subFolder = convertFolder(folder, warnings);
          collection.folders!.push(subFolder);
        } else if (folder.request) {
          collection.requests = collection.requests || [];
          collection.requests.push(convertRequest(folder));
        }
      }
    }

    return { success: true, data: collection, warnings: warnings.length ? warnings : undefined };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function convertFolder(folder: any, warnings: string[]): AtaFolder {
  const auth = folder?.auth ?? null;
  const subFolder: AtaFolder = {
    itemName: folder.name,
    itemCategory: ITEM_CATEGORY.FOLDER,
    isAuthInheritFromParent: !auth,
    folders: [],
    requests: [],
    auth,
    scripts: convertPostmanScriptToAtaScript(folder?.event),
  };

  if (folder.item) {
    for (const requestItem of folder.item) {
      if (requestItem.item) {
        const nestedAuth = requestItem?.auth ?? null;
        const nestedFolder: AtaFolder = {
          itemName: requestItem.name,
          itemCategory: ITEM_CATEGORY.FOLDER,
          isAuthInheritFromParent: !nestedAuth,
          requests: [],
          auth: nestedAuth,
          scripts: convertPostmanScriptToAtaScript(folder?.event),
        };
        for (const nestedRequest of requestItem.item) {
          if (nestedRequest?.request) {
            nestedFolder.requests!.push(convertRequest(nestedRequest));
          }
        }
        subFolder.folders!.push(nestedFolder);
      } else if (requestItem.request) {
        subFolder.requests!.push(convertRequest(requestItem));
      }
    }
  }

  return subFolder;
}

function convertRequest(requestItem: any): AtaRequest {
  if (!requestItem?.request) {
    throw new Error('Invalid request item structure');
  }

  const auth = requestItem.request.auth ?? null;
  let reqScripts: AtaScripts | null = null;
  if (requestItem?.event?.length) {
    reqScripts = convertPostmanScriptToAtaScript(requestItem.event);
  }

  const pathVariables =
    requestItem.request.url?.variable?.map((v: any) => ({
      key: v.key,
      value: v.value,
      type: 'path' as const,
      description: v.description || '',
      enabled: v?.disabled !== true,
    })) || [];

  let queryParams: any[] = [];
  if (Array.isArray(requestItem.request.url?.query)) {
    queryParams = requestItem.request.url.query.map((p: any) => ({
      key: p?.key,
      value: p?.value || '',
      type: 'query' as const,
      description: p.description || '',
      enabled: p?.disabled !== true,
    }));
  }

  const mode = requestItem.request.body?.mode ?? 'raw';
  let formUrlData: any[] = [];
  let reqData =
    mode === 'raw'
      ? requestItem.request.body?.raw
      : JSON.stringify(requestItem.request.body?.[mode]);

  if (mode === 'urlencoded') {
    formUrlData = (requestItem.request.body?.[mode] || []).map((item: any) => ({
      ...item,
      enabled: true,
      touched: true,
    }));
    const pairs = formUrlData.map((item: any) => [item.key, item.value]);
    reqData = new URLSearchParams(pairs).toString();
  }

  const reqBody = {
    reqData: reqData ?? '',
    reqFormat:
      mode === 'raw'
        ? (requestItem.request.body?.options?.raw?.language ?? 'json')
        : requestItem.request.body?.options?.[mode]?.language,
    reqType: mode,
    formUrlData: formUrlData.length ? formUrlData : undefined,
  };

  const requestData = {
    reqMethod: requestItem.request.method?.toUpperCase() || 'GET',
    reqApiUrl: requestItem.request.url?.raw || '',
    reqBody,
    reqParams: queryParams,
    reqVariables: pathVariables,
    reqScripts,
    reqHeaders:
      requestItem.request.header?.map((h: any) => ({
        key: h?.key,
        value: h?.value,
        enabled: h?.disabled !== true,
        touched: true,
      })) || [],
    auth,
  };

  const examples: AtaExample[] = [];
  if (requestItem.response?.length) {
    for (const example of requestItem.response) {
      const exMode = example?.originalRequest?.body?.mode || 'raw';
      const exReqBody = {
        reqData:
          exMode === 'raw'
            ? example?.originalRequest?.body?.raw
            : JSON.stringify(example?.originalRequest?.body?.[exMode]),
        reqFormat:
          exMode === 'raw'
            ? example?.originalRequest?.body?.options?.raw?.language
            : example?.originalRequest?.body?.options?.[exMode]?.language,
        reqType: exMode,
      };
      examples.push({
        itemName: example?.name ?? 'New Example',
        itemCategory: ITEM_CATEGORY.EXAMPLE,
        requestData: {
          reqMethod: example?.originalRequest?.method?.toUpperCase() ?? 'GET',
          reqApiUrl: example?.originalRequest?.url?.raw ?? '',
          reqBody: exReqBody,
          reqParams: queryParams,
          reqVariables: pathVariables,
          reqScripts,
          reqHeaders:
            example?.originalRequest?.header?.map((h: any) => ({
              key: h.key,
              value: h.value || `{${h.key}}`,
              enabled: h?.disabled !== true,
              touched: true,
            })) || [],
          auth,
        },
        responseData: {
          reqHeaders:
            example?.header?.map((h: any) => ({
              key: h.key,
              value: h.value || `{${h.key}}`,
              enabled: h?.disabled !== true,
              touched: true,
            })) || [],
          cookie: example?.cookie,
          resBody: example?.body,
          status: example?.status,
          code: example?.code,
          previewLanguage: example?._postman_previewlanguage,
        },
      });
    }
  }

  return {
    itemName: requestItem.name || 'Unnamed Request',
    itemCategory: ITEM_CATEGORY.REQUEST,
    reqApiUrl: requestData.reqApiUrl,
    requestData,
    examples: examples.length ? examples : undefined,
    isAuthInheritFromParent: !auth,
  };
}
