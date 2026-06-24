/** WSDL/SOAP types */

export interface WsdlDefinition {
  services: WsdlService[];
  targetNamespace?: string;
  types?: WsdlTypes;
}

export interface WsdlService {
  name: string;
  ports: WsdlPort[];
}

export interface WsdlPort {
  name: string;
  binding: string;
  address?: string;
  operations: WsdlOperation[];
}

export interface WsdlOperation {
  name: string;
  input?: WsdlMessage;
  output?: WsdlMessage;
  soapAction?: string;
}

export interface WsdlMessage {
  name?: string;
  parts?: WsdlPart[];
}

export interface WsdlPart {
  name: string;
  type?: string;
  element?: string;
}

export interface WsdlTypes {
  schemas?: WsdlSchema[];
}

export interface WsdlSchema {
  targetNamespace?: string;
  elements?: Record<string, WsdlElement>;
  complexTypes?: Record<string, WsdlComplexType>;
}

export interface WsdlElement {
  name: string;
  type?: string;
  complexType?: WsdlComplexType;
}

export interface WsdlComplexType {
  name?: string;
  elements?: WsdlElement[];
}
