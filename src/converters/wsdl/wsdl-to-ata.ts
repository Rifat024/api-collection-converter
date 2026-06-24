import type { AtaCollection, AtaRequest, AtaFolder } from '../../types/ata.types';
import type { ConvertResult } from '../../types/converter.types';
import type { Logger } from '../../logger';
import { ITEM_CATEGORY, VAR_TYPE } from '../../constants';
import { generateId } from '../../id';
import { parseXml } from '../../utils/xml-parser';

/**
 * Convert WSDL XML to ATA collection.
 * Parses services/ports/operations and creates SOAP-envelope requests.
 */
export function wsdlToAta(input: string | object, logger: Logger): ConvertResult<AtaCollection> {
  try {
    let wsdl: any;
    if (typeof input === 'string') {
      wsdl = parseXml(input);
    } else {
      wsdl = input;
    }

    // Navigate to definitions
    const definitions = wsdl?.definitions || wsdl;
    if (!definitions) {
      return { success: false, error: 'Invalid WSDL: no definitions found' };
    }

    const targetNamespace = definitions['@_targetNamespace'] || '';
    const serviceName =
      definitions.service?.['@_name'] ||
      (Array.isArray(definitions.service) ? definitions.service[0]?.['@_name'] : '') ||
      'WSDL Import';

    // Extract endpoint from service/port/address
    let endpoint = '';
    const service = Array.isArray(definitions.service)
      ? definitions.service[0]
      : definitions.service;
    if (service?.port) {
      const port = Array.isArray(service.port) ? service.port[0] : service.port;
      endpoint = port?.address?.['@_location'] || port?.['address']?.['@_location'] || '';
    }

    const variables: any[] = [];
    if (endpoint) {
      variables.push({
        _id: generateId(),
        variableName: 'soapEndpoint',
        currentVal: endpoint,
        initVal: endpoint,
        isActive: true,
        variableType: VAR_TYPE.DEFAULT,
      });
    }

    // Extract operations from portType/binding
    const operations: any[] = [];
    const portType = definitions.portType;
    const portTypes = Array.isArray(portType) ? portType : portType ? [portType] : [];

    for (const pt of portTypes) {
      const ops = Array.isArray(pt.operation) ? pt.operation : pt.operation ? [pt.operation] : [];
      for (const op of ops) {
        operations.push({
          name: op['@_name'] || op.name || 'UnnamedOperation',
          input: op.input?.['@_message'] || '',
          output: op.output?.['@_message'] || '',
        });
      }
    }

    // Also try binding for soapAction
    const binding = definitions.binding;
    const bindings = Array.isArray(binding) ? binding : binding ? [binding] : [];
    const soapActionMap = new Map<string, string>();
    for (const b of bindings) {
      const bOps = Array.isArray(b.operation) ? b.operation : b.operation ? [b.operation] : [];
      for (const op of bOps) {
        const opName = op['@_name'] || '';
        const soapAction = op?.operation?.['@_soapAction'] || '';
        if (opName) soapActionMap.set(opName, soapAction);
      }
    }

    const requests: AtaRequest[] = operations.map((op) => {
      const soapAction = soapActionMap.get(op.name) || `${targetNamespace}/${op.name}`;
      const soapEnvelope = buildSoapEnvelope(op.name, targetNamespace);

      return {
        itemName: op.name,
        itemCategory: ITEM_CATEGORY.REQUEST,
        reqApiUrl: endpoint || '{{soapEndpoint}}',
        requestData: {
          reqMethod: 'POST',
          reqApiUrl: endpoint || '{{soapEndpoint}}',
          reqBody: { reqData: soapEnvelope, reqFormat: 'xml', reqType: 'raw' },
          reqHeaders: [
            { key: 'Content-Type', value: 'text/xml; charset=utf-8', enabled: true },
            { key: 'SOAPAction', value: soapAction, enabled: true },
          ],
          reqParams: [],
          reqScripts: null,
        },
      };
    });

    const folders: AtaFolder[] = [];
    if (requests.length) {
      folders.push({
        itemName: serviceName,
        itemCategory: ITEM_CATEGORY.FOLDER,
        requests,
      });
    }

    const collection: AtaCollection = {
      itemName: serviceName,
      itemCategory: ITEM_CATEGORY.COLLECTION,
      isFavorite: false,
      isShared: false,
      folders,
      requests: [],
      variables,
    };

    return { success: true, data: collection };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

function buildSoapEnvelope(operationName: string, namespace: string): string {
  return [
    `<?xml version="1.0" encoding="utf-8"?>`,
    `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"${namespace ? ` xmlns:tns="${namespace}"` : ''}>`,
    `  <soap:Header/>`,
    `  <soap:Body>`,
    `    <tns:${operationName}>`,
    `      <!-- Add parameters here -->`,
    `    </tns:${operationName}>`,
    `  </soap:Body>`,
    `</soap:Envelope>`,
  ].join('\n');
}
