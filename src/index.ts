// Register all converters with the registry
import { registerConverter } from './converters/registry';
import { createPostmanConverter } from './converters/postman';
import { createSwaggerConverter } from './converters/swagger';
import { createOpenApiConverter } from './converters/openapi';
import { createCurlConverter } from './converters/curl';
import { createHarConverter } from './converters/har';
import { createInsomniaConverter } from './converters/insomnia';
import { createAwsGatewayConverter } from './converters/aws-gateway';
import { createGraphQLConverter } from './converters/graphql';
import { createRamlConverter } from './converters/raml';
import { createWsdlConverter } from './converters/wsdl';

registerConverter('postman', createPostmanConverter);
registerConverter('swagger', createSwaggerConverter);
registerConverter('openapi', createOpenApiConverter);
registerConverter('curl', createCurlConverter);
registerConverter('har', createHarConverter);
registerConverter('insomnia', createInsomniaConverter);
registerConverter('awsGateway', createAwsGatewayConverter);
registerConverter('graphql', createGraphQLConverter);
registerConverter('raml', createRamlConverter);
registerConverter('wsdl', createWsdlConverter);

// Facades — the primary public API
export { ata } from './facades/ata.facade';
export { postman } from './facades/postman.facade';
export { swagger } from './facades/swagger.facade';
export { openapi } from './facades/openapi.facade';
export { curl } from './facades/curl.facade';
export { har } from './facades/har.facade';
export { insomnia } from './facades/insomnia.facade';
export { raml } from './facades/raml.facade';
export { graphql } from './facades/graphql.facade';
export { wsdl } from './facades/wsdl.facade';
export { awsGateway } from './facades/aws-gateway.facade';

// Registry for advanced usage
export { convert, getConverter, getRegisteredFormats } from './converters/registry';

// Types
export type { AtaCollection, AtaRequest, AtaFolder, AtaExample, AtaRequestData, AtaScripts, AtaReqBody } from './types/ata.types';
export type { PostmanCollection, PostmanItem, PostmanRequest, PostmanUrl } from './types/postman.types';
export type { SwaggerSpec, SwaggerOperation, SwaggerParameter } from './types/swagger.types';
export type { OpenApiSpec, OpenApiOperation, OpenApiParameter } from './types/openapi3.types';
export type { HarLog, HarEntry, HarRequest } from './types/har.types';
export type { CurlCommand } from './types/curl.types';
export type { InsomniaExport, InsomniaResource } from './types/insomnia.types';
export type { GraphQLIntrospection, GraphQLSchema } from './types/graphql.types';
export type { WsdlDefinition, WsdlService, WsdlOperation } from './types/wsdl.types';
export type { AwsApiDetails, AwsResource, AwsMethod } from './types/aws-gateway.types';
export type { ConvertResult, ConvertOptions, FormatName } from './types/converter.types';
export type { Header, Param, Variable } from './types/common.types';
export type { Logger } from './logger';

// Utilities
export { removeCommentsFromJSON, prepareExportJson } from './utils/json-utils';
export { dereferenceLocalRefs, resolveJsonPointer } from './utils/json-ref';
export { buildExampleFromSchema, guessExampleByType } from './utils/schema-example';
export { generateId } from './id';
export { ITEM_CATEGORY, VAR_TYPE, REQ_METHOD } from './constants';
