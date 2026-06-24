import type { Header, Param, Variable } from './common.types';

export interface AtaReqBody {
  reqData: string;
  reqFormat?: string;
  reqType?: string;
  formUrlData?: Array<{
    key: string;
    value: string;
    enabled?: boolean;
    touched?: boolean;
    description?: string;
    type?: string;
  }>;
}

export interface AtaScripts {
  pre?: string;
  post?: string;
}

export interface AtaRequestData {
  reqMethod: string;
  reqApiUrl: string;
  reqBody?: AtaReqBody;
  reqHeaders?: Header[];
  reqParams?: Param[];
  reqVariables?: Param[];
  reqScripts?: AtaScripts | null;
  auth?: unknown;
}

export interface AtaResponseData {
  reqHeaders?: Header[];
  cookie?: unknown;
  resBody?: string;
  status?: string;
  code?: number;
  previewLanguage?: string;
}

export interface AtaExample {
  itemName: string;
  itemCategory: string;
  requestData?: AtaRequestData;
  responseData?: AtaResponseData;
}

export interface AtaRequest {
  itemName: string;
  itemCategory: string;
  reqApiUrl?: string;
  requestData: AtaRequestData;
  examples?: AtaExample[];
  isAuthInheritFromParent?: boolean;
}

export interface AtaFolder {
  itemName: string;
  itemCategory: string;
  folders?: AtaFolder[];
  requests?: AtaRequest[];
  auth?: unknown;
  scripts?: AtaScripts | null;
  isAuthInheritFromParent?: boolean;
}

export interface AtaCollection {
  itemName: string;
  itemCategory: string;
  isFavorite?: boolean;
  isShared?: boolean;
  folders?: AtaFolder[];
  requests?: AtaRequest[];
  variables?: Variable[];
  auth?: unknown;
  scripts?: AtaScripts | null;
  activeDataSet?: {
    variables?: Variable[];
  };
  dataSets?: unknown;
}
