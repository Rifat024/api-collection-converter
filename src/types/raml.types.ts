/** RAML types */

export interface RamlSpec {
  title: string;
  version?: string;
  baseUri?: string;
  mediaType?: string;
  protocols?: string[];
  types?: Record<string, RamlType>;
  resources?: Record<string, RamlResource>;
}

export interface RamlResource {
  displayName?: string;
  description?: string;
  methods?: Record<string, RamlMethod>;
  resources?: Record<string, RamlResource>;
  uriParameters?: Record<string, RamlParameter>;
}

export interface RamlMethod {
  description?: string;
  headers?: Record<string, RamlParameter>;
  queryParameters?: Record<string, RamlParameter>;
  body?: Record<string, RamlBody>;
  responses?: Record<string, RamlResponse>;
}

export interface RamlParameter {
  type?: string;
  required?: boolean;
  description?: string;
  example?: string;
  default?: string;
  enum?: string[];
}

export interface RamlBody {
  type?: string;
  example?: string;
  schema?: string;
}

export interface RamlResponse {
  description?: string;
  body?: Record<string, RamlBody>;
}

export interface RamlType {
  type?: string;
  properties?: Record<string, RamlParameter>;
}
