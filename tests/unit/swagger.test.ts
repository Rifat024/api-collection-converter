import { describe, it, expect } from 'vitest';
import { swagger } from '../../src/index';
import swaggerFixture from '../fixtures/swagger-spec.json';

describe('Swagger Converter', () => {
  describe('toAta', () => {
    it('should convert a valid Swagger 2.0 spec to ATA format', () => {
      const result = swagger.toAta(swaggerFixture);
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.itemName).toBe('Petstore API');
      expect(result.data!.itemCategory).toBe('COLLECTION');
    });

    it('should create baseUrl variable from host/basePath/schemes', () => {
      const result = swagger.toAta(swaggerFixture);
      expect(result.data!.variables).toBeDefined();
      const baseUrlVar = result.data!.variables!.find(v => v.variableName === 'baseUrl');
      expect(baseUrlVar).toBeDefined();
      expect(baseUrlVar!.currentVal).toBe('https://petstore.example.com/v1');
    });

    it('should convert all paths and methods to requests', () => {
      const result = swagger.toAta(swaggerFixture);
      // /pets GET, /pets POST, /pets/{petId} GET = 3 requests
      expect(result.data!.requests).toHaveLength(3);
    });

    it('should preserve method names', () => {
      const result = swagger.toAta(swaggerFixture);
      const methods = result.data!.requests!.map(r => r.requestData.reqMethod);
      expect(methods).toContain('GET');
      expect(methods).toContain('POST');
    });

    it('should handle body parameters and build example', () => {
      const result = swagger.toAta(swaggerFixture);
      const postReq = result.data!.requests!.find(r => r.requestData.reqMethod === 'POST');
      expect(postReq).toBeDefined();
      const bodyData = JSON.parse(postReq!.requestData.reqBody!.reqData);
      expect(bodyData).toHaveProperty('name');
      expect(bodyData).toHaveProperty('tag');
    });

    it('should handle query parameters', () => {
      const result = swagger.toAta(swaggerFixture);
      const listReq = result.data!.requests!.find(r => r.itemName === 'List pets');
      expect(listReq!.requestData.reqParams!.length).toBeGreaterThan(0);
      expect(listReq!.requestData.reqParams![0].key).toBe('limit');
    });
  });

  describe('toPostman (via ATA hub)', () => {
    it('should convert Swagger to Postman through ATA', () => {
      const result = swagger.toPostman(swaggerFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).info.name).toBe('Petstore API');
      expect((result.data as any).item.length).toBeGreaterThan(0);
    });
  });
});
