/** Insomnia v4 export types */

export interface InsomniaExport {
  _type: 'export';
  __export_format: number;
  __export_date?: string;
  __export_source?: string;
  resources: InsomniaResource[];
}

export interface InsomniaResource {
  _id: string;
  _type: 'workspace' | 'request_group' | 'request' | 'environment' | 'cookie_jar' | 'api_spec';
  parentId: string | null;
  name: string;
  description?: string;
  url?: string;
  method?: string;
  headers?: InsomniaHeader[];
  parameters?: InsomniaParameter[];
  body?: InsomniaBody;
  authentication?: InsomniaAuth;
}

export interface InsomniaHeader {
  name: string;
  value: string;
  disabled?: boolean;
}

export interface InsomniaParameter {
  name: string;
  value: string;
  disabled?: boolean;
}

export interface InsomniaBody {
  mimeType?: string;
  text?: string;
  params?: InsomniaBodyParam[];
}

export interface InsomniaBodyParam {
  name: string;
  value: string;
  disabled?: boolean;
}

export interface InsomniaAuth {
  type?: string;
  token?: string;
  username?: string;
  password?: string;
}
