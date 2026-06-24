import type { AtaCollection } from '../../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../../types/converter.types';
import { BaseConverter } from '../base-converter';
import { awsGatewayToAta } from './aws-to-ata';

export class AwsGatewayConverter extends BaseConverter<{ apiDetails: any; resources: any[]; baseUrl: string }> {
  toAta(input: { apiDetails: any; resources: any[]; baseUrl: string }): ConvertResult<AtaCollection> {
    return awsGatewayToAta(input.apiDetails, input.resources, input.baseUrl, this.logger);
  }

  fromAta(_collection: AtaCollection): ConvertResult<any> {
    return {
      success: false,
      error: 'Export to AWS API Gateway format is not supported',
    };
  }
}

export function createAwsGatewayConverter(options?: ConvertOptions): AwsGatewayConverter {
  return new AwsGatewayConverter(options);
}
