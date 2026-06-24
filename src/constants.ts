export const ITEM_CATEGORY = {
  COLLECTION: 'COLLECTION',
  FOLDER: 'FOLDER',
  REQUEST: 'REQUEST',
  EXAMPLE: 'EXAMPLE',
  RESPONSE: 'RESPONSE',
} as const;

export const VAR_TYPE = {
  ENV: 'ENV',
  COLLECTION: 'COLLECTION',
  VAULT: 'VAULT',
  DEFAULT: 'DEFAULT',
  SECRET: 'SECRET',
} as const;

export const REQ_METHOD = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
  HEAD: 'HEAD',
  OPTIONS: 'OPTIONS',
} as const;

export type ItemCategory = (typeof ITEM_CATEGORY)[keyof typeof ITEM_CATEGORY];
export type VarType = (typeof VAR_TYPE)[keyof typeof VAR_TYPE];
export type ReqMethod = (typeof REQ_METHOD)[keyof typeof REQ_METHOD];
