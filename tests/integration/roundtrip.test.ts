import { describe, it, expect } from 'vitest';
import { postman, swagger, openapi, curl, har, insomnia, ata } from '../../src/index';
import postmanFixture from '../fixtures/postman-collection.json';
import swaggerFixture from '../fixtures/swagger-spec.json';
import openapiFixture from '../fixtures/openapi3-spec.json';
import harFixture from '../fixtures/har-log.json';
import insomniaFixture from '../fixtures/insomnia-export.json';

describe('Integration: Roundtrip Tests', () => {
  describe('Postman -> ATA -> Postman', () => {
    it('should preserve collection name', () => {
      const ataResult = postman.toAta(postmanFixture);
      expect(ataResult.success).toBe(true);
      const pmResult = ata.toPostman(ataResult.data!);
      expect(pmResult.success).toBe(true);
      expect((pmResult.data as any).info.name).toBe('Sample Postman Collection');
    });

    it('should preserve request count', () => {
      const ataResult = postman.toAta(postmanFixture);
      const totalOriginal = countItems(postmanFixture.item);
      const pmResult = ata.toPostman(ataResult.data!);
      const totalRoundtrip = countItems((pmResult.data as any).item);
      expect(totalRoundtrip).toBe(totalOriginal);
    });
  });

  describe('Swagger -> ATA -> Swagger', () => {
    it('should preserve collection name', () => {
      const ataResult = swagger.toAta(swaggerFixture);
      expect(ataResult.success).toBe(true);
      const swResult = ata.toSwagger(ataResult.data!);
      expect(swResult.success).toBe(true);
      expect((swResult.data as any).info.title).toBe('Petstore API');
    });

    it('should preserve request paths', () => {
      const ataResult = swagger.toAta(swaggerFixture);
      const swResult = ata.toSwagger(ataResult.data!);
      const paths = Object.keys((swResult.data as any).paths);
      expect(paths.length).toBeGreaterThan(0);
    });
  });

  describe('Cross-format conversion', () => {
    it('Postman -> Swagger should succeed', () => {
      const result = postman.toSwagger(postmanFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).swagger).toBe('2.0');
    });

    it('Swagger -> Postman should succeed', () => {
      const result = swagger.toPostman(swaggerFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).info.schema).toContain('postman');
    });

    it('Swagger -> OpenAPI should succeed', () => {
      const result = swagger.toOpenApi(swaggerFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).openapi).toBe('3.0.3');
    });

    it('OpenAPI -> Postman should succeed', () => {
      const result = openapi.toPostman(openapiFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).info.name).toBe('User API');
    });

    it('HAR -> Postman should succeed', () => {
      const result = har.toPostman(harFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).item.length).toBeGreaterThan(0);
    });

    it('Insomnia -> Postman should succeed', () => {
      const result = insomnia.toPostman(insomniaFixture);
      expect(result.success).toBe(true);
      expect((result.data as any).item.length).toBeGreaterThan(0);
    });

    it('cURL -> Swagger should succeed', () => {
      const result = curl.toSwagger("curl -X GET 'https://api.example.com/pets'");
      expect(result.success).toBe(true);
      expect((result.data as any).swagger).toBe('2.0');
    });

    it('Swagger -> cURL should succeed', () => {
      const result = swagger.toCurl(swaggerFixture);
      expect(result.success).toBe(true);
      expect((result.data as string[]).length).toBeGreaterThan(0);
      expect((result.data as string[])[0]).toContain('curl');
    });
  });
});

function countItems(items: any[]): number {
  let count = 0;
  for (const item of items) {
    if (item.item) {
      count += countItems(item.item);
    } else {
      count++;
    }
  }
  return count;
}
