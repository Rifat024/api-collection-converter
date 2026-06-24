import { describe, it, expect } from 'vitest';
import { openapi, ata } from '../../src/index';
import openapiFixture from '../fixtures/openapi3-spec.json';

describe('OpenAPI 3.x Converter', () => {
  describe('toAta', () => {
    it('should convert a valid OpenAPI 3.x spec to ATA', () => {
      const result = openapi.toAta(openapiFixture);
      expect(result.success).toBe(true);
      expect(result.data!.itemName).toBe('User API');
    });

    it('should extract baseUrl from servers', () => {
      const result = openapi.toAta(openapiFixture);
      const baseUrlVar = result.data!.variables!.find(v => v.variableName === 'baseUrl');
      expect(baseUrlVar!.currentVal).toBe('https://api.example.com/v2');
    });

    it('should handle requestBody with content schema', () => {
      const result = openapi.toAta(openapiFixture);
      const postReq = result.data!.requests!.find(r => r.requestData.reqMethod === 'POST');
      const body = JSON.parse(postReq!.requestData.reqBody!.reqData);
      expect(body).toHaveProperty('name');
      expect(body).toHaveProperty('email');
    });
  });

  describe('fromAta (toOpenApi)', () => {
    it('should convert ATA back to OpenAPI 3.0.3', () => {
      const ataResult = openapi.toAta(openapiFixture);
      const result = ata.toOpenApi(ataResult.data!);
      expect(result.success).toBe(true);
      expect((result.data as any).openapi).toBe('3.0.3');
      expect((result.data as any).paths).toBeDefined();
    });
  });
});
