/** GraphQL introspection/SDL types */

export interface GraphQLIntrospection {
  data?: {
    __schema: GraphQLSchema;
  };
  __schema?: GraphQLSchema;
}

export interface GraphQLSchema {
  queryType?: { name: string } | null;
  mutationType?: { name: string } | null;
  subscriptionType?: { name: string } | null;
  types: GraphQLType[];
}

export interface GraphQLType {
  kind: string;
  name: string;
  description?: string;
  fields?: GraphQLField[] | null;
  inputFields?: GraphQLInputValue[] | null;
  interfaces?: GraphQLTypeRef[] | null;
  enumValues?: GraphQLEnumValue[] | null;
  possibleTypes?: GraphQLTypeRef[] | null;
}

export interface GraphQLField {
  name: string;
  description?: string;
  args: GraphQLInputValue[];
  type: GraphQLTypeRef;
  isDeprecated?: boolean;
  deprecationReason?: string;
}

export interface GraphQLInputValue {
  name: string;
  description?: string;
  type: GraphQLTypeRef;
  defaultValue?: string;
}

export interface GraphQLTypeRef {
  kind: string;
  name?: string | null;
  ofType?: GraphQLTypeRef | null;
}

export interface GraphQLEnumValue {
  name: string;
  description?: string;
  isDeprecated?: boolean;
}
