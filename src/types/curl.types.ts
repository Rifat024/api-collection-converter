/** cURL parsed representation */

export interface CurlCommand {
  url: string;
  method: string;
  headers: CurlHeader[];
  data?: string;
  dataType?: 'raw' | 'form' | 'urlencoded';
  user?: string;
  insecure?: boolean;
  compressed?: boolean;
}

export interface CurlHeader {
  key: string;
  value: string;
}

export interface CurlCollection {
  commands: CurlCommand[];
}
