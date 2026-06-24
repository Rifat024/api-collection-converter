/** Postman Collection v2.1.0 types */

export interface PostmanCollection {
  info: PostmanInfo;
  item: PostmanItem[];
  variable?: PostmanVariable[];
  auth?: unknown;
  event?: PostmanEvent[];
}

export interface PostmanInfo {
  name: string;
  schema: string;
  description?: string;
}

export interface PostmanItem {
  name: string;
  item?: PostmanItem[];
  request?: PostmanRequest;
  response?: PostmanResponse[];
  event?: PostmanEvent[];
  auth?: unknown;
}

export interface PostmanRequest {
  method: string;
  header: PostmanHeader[];
  url: PostmanUrl;
  body?: PostmanBody;
  auth?: unknown;
}

export interface PostmanUrl {
  raw: string;
  protocol?: string;
  host?: string[];
  path?: string[];
  port?: string;
  query?: PostmanQueryParam[];
  variable?: PostmanPathVariable[];
}

export interface PostmanHeader {
  key: string;
  value: string;
  type?: string;
  disabled?: boolean;
}

export interface PostmanQueryParam {
  key: string;
  value?: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanPathVariable {
  key: string;
  value?: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanBody {
  mode: string;
  raw?: string;
  urlencoded?: PostmanUrlEncodedParam[];
  formdata?: PostmanFormDataParam[];
  options?: Record<string, { language?: string }>;
}

export interface PostmanUrlEncodedParam {
  key: string;
  value: string;
  disabled?: boolean;
  description?: string;
  type?: string;
}

export interface PostmanFormDataParam {
  key: string;
  value?: string;
  type?: string;
  src?: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanVariable {
  key: string;
  value: string;
  type?: string;
  enabled?: boolean;
}

export interface PostmanEvent {
  listen: string;
  script: {
    exec: string[];
    type?: string;
    packages?: Record<string, unknown>;
  };
}

export interface PostmanResponse {
  name?: string;
  originalRequest?: PostmanRequest;
  status?: string;
  code?: number;
  _postman_previewlanguage?: string;
  header?: PostmanHeader[];
  cookie?: unknown;
  body?: string;
}
