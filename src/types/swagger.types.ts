/** Swagger 2.0 types */

export interface SwaggerSpec {
  swagger: '2.0';
  info: SwaggerInfo;
  host?: string;
  basePath?: string;
  schemes?: string[];
  paths: Record<string, SwaggerPathItem>;
  definitions?: Record<string, SwaggerSchema>;
  securityDefinitions?: Record<string, SwaggerSecurityDefinition>;
  parameters?: Record<string, SwaggerParameter>;
}

export interface SwaggerInfo {
  title: string;
  version: string;
  description?: string;
}

export interface SwaggerPathItem {
  [method: string]: SwaggerOperation | undefined;
}

export interface SwaggerOperation {
  summary?: string;
  description?: string;
  operationId?: string;
  consumes?: string[];
  produces?: string[];
  parameters?: SwaggerParameter[];
  responses?: Record<string, SwaggerResponse>;
  tags?: string[];
}

export interface SwaggerParameter {
  name: string;
  in: 'query' | 'header' | 'path' | 'body' | 'formData';
  required?: boolean;
  type?: string;
  schema?: SwaggerSchema;
  description?: string;
  disabled?: boolean;
}

export interface SwaggerResponse {
  description: string;
  schema?: SwaggerSchema;
}

export interface SwaggerSchema {
  type?: string;
  format?: string;
  properties?: Record<string, SwaggerSchema>;
  items?: SwaggerSchema;
  $ref?: string;
  allOf?: SwaggerSchema[];
  oneOf?: SwaggerSchema[];
  anyOf?: SwaggerSchema[];
  example?: unknown;
  'x-example'?: unknown;
  default?: unknown;
  enum?: unknown[];
  required?: string[];
}

export interface SwaggerSecurityDefinition {
  type: string;
  name?: string;
  in?: string;
  description?: string;
}
