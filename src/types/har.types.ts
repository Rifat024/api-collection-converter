/** HAR 1.2 types */

export interface HarLog {
  log: {
    version: string;
    creator?: { name: string; version: string };
    entries: HarEntry[];
  };
}

export interface HarEntry {
  request: HarRequest;
  response?: HarResponse;
  startedDateTime?: string;
  time?: number;
}

export interface HarRequest {
  method: string;
  url: string;
  httpVersion?: string;
  headers: HarNameValue[];
  queryString: HarNameValue[];
  postData?: HarPostData;
  cookies?: HarCookie[];
}

export interface HarResponse {
  status: number;
  statusText?: string;
  httpVersion?: string;
  headers: HarNameValue[];
  content?: HarContent;
  cookies?: HarCookie[];
}

export interface HarNameValue {
  name: string;
  value: string;
}

export interface HarPostData {
  mimeType: string;
  text?: string;
  params?: HarParam[];
}

export interface HarParam {
  name: string;
  value?: string;
}

export interface HarContent {
  size: number;
  mimeType: string;
  text?: string;
}

export interface HarCookie {
  name: string;
  value: string;
  path?: string;
  domain?: string;
}
