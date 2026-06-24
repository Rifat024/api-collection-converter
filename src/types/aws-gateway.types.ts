/** AWS API Gateway types */

export interface AwsApiDetails {
  name?: string;
  description?: string;
  id?: string;
}

export interface AwsResource {
  id?: string;
  path?: string;
  resourceMethods?: Record<string, AwsMethod>;
}

export interface AwsMethod {
  httpMethod?: string;
  authorizationType?: string;
  apiKeyRequired?: boolean;
  requestParameters?: Record<string, boolean>;
  methodIntegration?: {
    type?: string;
    uri?: string;
  };
  requestModels?: Record<string, string>;
}
