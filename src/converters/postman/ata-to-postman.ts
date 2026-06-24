import type { AtaCollection } from '../../types/ata.types';
import type { PostmanCollection } from '../../types/postman.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { mapUrl } from '../../utils/url-parser';
import { convertAtaScriptToPostmanScript } from '../../utils/script-converter';

export function ataToPostman(collection: AtaCollection, logger: Logger): ConvertResult<PostmanCollection> {
  try {
    const postmanJson: any = {
      info: {
        name: collection.itemName || 'Converted Collection',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      },
      item: [],
      variable: [],
    };

    if (collection.requests?.length) {
      postmanJson.item.push(...collection.requests.map(mapRequestToPostmanItem));
    }

    if (collection.folders?.length) {
      postmanJson.item.push(...collection.folders.map(mapFolderToPostmanItem));
    }

    if (collection.scripts) {
      postmanJson.event = convertAtaScriptToPostmanScript(collection.scripts);
    }

    if (collection.auth) {
      postmanJson.auth = collection.auth;
    }

    if (collection.activeDataSet?.variables?.length) {
      for (const variable of collection.activeDataSet.variables) {
        postmanJson.variable.push({
          key: variable.variableName,
          value: variable.currentVal,
          type: 'default',
        });
      }
    }

    return { success: true, data: postmanJson };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function mapFolderToPostmanItem(folder: any): any {
  const postmanFolder: any = {
    name: folder.itemName,
    item: [],
  };

  if (folder.auth) postmanFolder.auth = folder.auth;
  if (folder.scripts) {
    postmanFolder.event = convertAtaScriptToPostmanScript(folder.scripts);
  }

  if (folder.requests?.length) {
    postmanFolder.item = folder.requests.map(mapRequestToPostmanItem);
  }

  if (folder.folders?.length) {
    postmanFolder.item.push(...folder.folders.map(mapFolderToPostmanItem));
  }

  return postmanFolder;
}

function mapRequestToPostmanItem(request: any): any {
  const responseList: any[] = [];
  if (request.examples?.length) {
    for (const example of request.examples) {
      responseList.push({
        name: example?.name ?? example?.itemName,
        originalRequest: {
          method: example?.requestData?.reqMethod,
          header: mapHeaders(example.requestData?.reqHeaders || []),
          url: mapUrl(example.requestData?.reqApiUrl || ''),
          body: example.requestData?.reqBody ? mapRequestBody(example.requestData.reqBody) : undefined,
        },
        status: example?.responseData?.status,
        code: example?.responseData?.code,
        _postman_previewlanguage: example?.responseData?.previewLanguage,
        header: example?.responseData?.header,
        cookie: example?.responseData?.cookie,
        body: example?.responseData?.resBody,
      });
    }
  }

  const postmanRequest: any = {
    name: request.itemName,
    request: {
      method: request.requestData?.reqMethod || 'GET',
      header: mapHeaders(request.requestData?.reqHeaders || []),
      url: mapUrl(request.requestData?.reqApiUrl || ''),
      body: request.requestData?.reqBody ? mapRequestBody(request.requestData.reqBody) : undefined,
      auth: request.requestData?.auth,
    },
    response: responseList,
  };

  if (request.requestData?.reqScripts) {
    postmanRequest.event = convertAtaScriptToPostmanScript(request.requestData.reqScripts);
  }

  return postmanRequest;
}

function mapHeaders(headers: any[]): any[] {
  return headers.map((h: any) => ({
    key: h.key,
    value: h.value,
    type: 'text',
  }));
}

function mapRequestBody(body: any): any {
  let raw = body.reqData ?? '';
  if (body.reqType === 'urlencoded') {
    raw = (body.formUrlData || []).map(({ enabled, touched, ...rest }: any) => rest);
  }
  return {
    mode: body.reqType ?? 'raw',
    [body.reqType ?? 'raw']: raw,
    options: {
      [body.reqType ?? 'raw']: {
        language: body.reqFormat,
      },
    },
  };
}
