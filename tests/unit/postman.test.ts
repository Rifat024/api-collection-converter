import { describe, it, expect } from 'vitest';
import { postman } from '../../src/index';
import postmanFixture from '../fixtures/postman-collection.json';

describe('Postman Converter', () => {
  describe('toAta', () => {
    it('should convert a valid Postman collection to ATA format', () => {
      const result = postman.toAta(postmanFixture);
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.itemName).toBe('Sample Postman Collection');
      expect(result.data!.itemCategory).toBe('COLLECTION');
    });

    it('should preserve folder structure', () => {
      const result = postman.toAta(postmanFixture);
      expect(result.data!.folders).toHaveLength(1);
      expect(result.data!.folders![0].itemName).toBe('Users');
      expect(result.data!.folders![0].requests).toHaveLength(2);
    });

    it('should handle top-level requests', () => {
      const result = postman.toAta(postmanFixture);
      expect(result.data!.requests).toHaveLength(1);
      expect(result.data!.requests![0].itemName).toBe('Health Check');
    });

    it('should convert variables', () => {
      const result = postman.toAta(postmanFixture);
      expect(result.data!.variables).toHaveLength(1);
      expect(result.data!.variables![0].variableName).toBe('baseUrl');
      expect(result.data!.variables![0].currentVal).toBe('https://api.example.com');
    });

    it('should convert request methods and URLs', () => {
      const result = postman.toAta(postmanFixture);
      const getReq = result.data!.folders![0].requests![0];
      expect(getReq.requestData.reqMethod).toBe('GET');
      expect(getReq.requestData.reqApiUrl).toBe('{{baseUrl}}/users?page=1');
    });

    it('should convert request body', () => {
      const result = postman.toAta(postmanFixture);
      const postReq = result.data!.folders![0].requests![1];
      expect(postReq.requestData.reqMethod).toBe('POST');
      expect(postReq.requestData.reqBody!.reqData).toContain('John');
      expect(postReq.requestData.reqBody!.reqFormat).toBe('json');
    });

    it('should convert examples/responses', () => {
      const result = postman.toAta(postmanFixture);
      const getReq = result.data!.folders![0].requests![0];
      expect(getReq.examples).toHaveLength(1);
      expect(getReq.examples![0].itemName).toBe('Success Response');
      expect(getReq.examples![0].responseData!.code).toBe(200);
    });

    it('should convert scripts', () => {
      const result = postman.toAta(postmanFixture);
      expect(result.data!.scripts).toBeDefined();
      expect(result.data!.scripts!.pre).toContain('console.log');
    });

    it('should return error for truly invalid input', () => {
      const result = postman.toAta(null);
      expect(result.success).toBe(false);
    });
  });

  describe('toSwagger (via ATA hub)', () => {
    it('should convert Postman to Swagger through ATA', () => {
      const result = postman.toSwagger(postmanFixture);
      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('swagger', '2.0');
      expect(result.data).toHaveProperty('paths');
    });
  });

  describe('toOpenApi (via ATA hub)', () => {
    it('should convert Postman to OpenAPI 3.x through ATA', () => {
      const result = postman.toOpenApi(postmanFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).openapi).toBe('3.0.3');
    });
  });
});
