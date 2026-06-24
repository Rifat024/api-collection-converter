import type { AtaCollection, AtaRequest } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY } from '../../constants';

export function harToAta(harJson: any, logger: Logger): ConvertResult<AtaCollection> {
  try {
    const log = harJson?.log || harJson;
    const entries = log?.entries;

    if (!Array.isArray(entries)) {
      return { success: false, error: 'Invalid HAR format: missing log.entries array' };
    }

    const requests: AtaRequest[] = [];

    for (const entry of entries) {
      const req = entry.request;
      if (!req) continue;

      let urlPath = '/';
      try {
        urlPath = new URL(req.url).pathname;
      } catch {
        urlPath = req.url;
      }

      const headers = (req.headers || [])
        .filter((h: any) => !h.name.startsWith(':'))
        .map((h: any) => ({
          key: h.name,
          value: h.value,
          enabled: true,
        }));

      const queryParams = (req.queryString || []).map((q: any) => ({
        key: q.name,
        value: q.value,
        enabled: true,
      }));

      let reqData = '';
      if (req.postData?.text) {
        reqData = req.postData.text;
      } else if (req.postData?.params?.length) {
        const pairs = req.postData.params.map((p: any) => [p.name, p.value || '']);
        reqData = new URLSearchParams(pairs).toString();
      }

      requests.push({
        itemName: `${req.method} ${urlPath}`,
        itemCategory: ITEM_CATEGORY.REQUEST,
        reqApiUrl: req.url,
        requestData: {
          reqMethod: req.method?.toUpperCase() || 'GET',
          reqApiUrl: req.url,
          reqBody: { reqData, reqFormat: 'json', reqType: 'raw' },
          reqHeaders: headers,
          reqParams: queryParams,
          reqScripts: null,
        },
      });
    }

    const collection: AtaCollection = {
      itemName: 'HAR Import',
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      requests,
      variables: [],
    };

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
