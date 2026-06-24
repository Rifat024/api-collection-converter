import type { Logger } from '../logger';

export interface ConvertOptions {
  logger?: Logger;
}

export interface ConvertResult<T = unknown> {
  success: boolean;
  data?: T;
  warnings?: string[];
  error?: string;
}

export type FormatName =
  | 'ata'
  | 'postman'
  | 'swagger'
  | 'openapi'
  | 'insomnia'
  | 'har'
  | 'curl'
  | 'raml'
  | 'graphql'
  | 'wsdl'
  | 'awsGateway';
