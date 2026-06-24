export interface Header {
  key: string;
  value: string;
  enabled?: boolean;
  touched?: boolean;
  description?: string;
}

export interface Param {
  key: string;
  value: string;
  type?: 'query' | 'path';
  enabled?: boolean;
  description?: string;
}

export interface Variable {
  _id: string;
  variableName: string;
  currentVal: string;
  initVal: string;
  isActive: boolean;
  variableType: string;
}

export interface KeyValue {
  key: string;
  value: string;
  enabled?: boolean;
  description?: string;
}
