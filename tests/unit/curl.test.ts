import { describe, it, expect } from 'vitest';
import { curl, ata } from '../../src/index';

describe('cURL Converter', () => {
  describe('toAta', () => {
    it('should parse a simple GET curl command', () => {
      const result = curl.toAta("curl 'https://api.example.com/users'");
      expect(result.success).toBe(true);
      expect(result.data!.requests).toHaveLength(1);
      expect(result.data!.requests![0].requestData.reqMethod).toBe('GET');
      expect(result.data!.requests![0].requestData.reqApiUrl).toBe('https://api.example.com/users');
    });

    it('should parse curl with -X method', () => {
      const result = curl.toAta("curl -X POST 'https://api.example.com/users'");
      expect(result.success).toBe(true);
      expect(result.data!.requests![0].requestData.reqMethod).toBe('POST');
    });

    it('should parse curl with headers', () => {
      const result = curl.toAta(
        "curl -H 'Content-Type: application/json' -H 'Authorization: Bearer abc123' 'https://api.example.com/users'"
      );
      expect(result.success).toBe(true);
      const headers = result.data!.requests![0].requestData.reqHeaders;
      expect(headers).toHaveLength(2);
      expect(headers![0].key).toBe('Content-Type');
      expect(headers![1].key).toBe('Authorization');
    });

    it('should parse curl with -d data and default to POST', () => {
      const result = curl.toAta(
        `curl -d '{"name":"John"}' -H 'Content-Type: application/json' 'https://api.example.com/users'`
      );
      expect(result.success).toBe(true);
      expect(result.data!.requests![0].requestData.reqMethod).toBe('POST');
      expect(result.data!.requests![0].requestData.reqBody!.reqData).toBe('{"name":"John"}');
    });

    it('should handle multiline curl with backslash continuations', () => {
      const input = `curl -X PUT \\\n  -H 'Content-Type: application/json' \\\n  -d '{"name":"Jane"}' \\\n  'https://api.example.com/users/1'`;
      const result = curl.toAta(input);
      expect(result.success).toBe(true);
      expect(result.data!.requests![0].requestData.reqMethod).toBe('PUT');
    });

    it('should parse multiple curl commands', () => {
      const result = curl.toAta([
        "curl 'https://api.example.com/users'",
        "curl -X DELETE 'https://api.example.com/users/1'"
      ]);
      expect(result.success).toBe(true);
      expect(result.data!.requests).toHaveLength(2);
    });
  });

  describe('toCurl (from ATA)', () => {
    it('should generate curl commands from ATA via postman roundtrip', () => {
      const ataResult = curl.toAta("curl -X GET -H 'Accept: application/json' 'https://api.example.com/items'");
      expect(ataResult.success).toBe(true);

      const curlResult = ata.toCurl(ataResult.data!);
      expect(curlResult.success).toBe(true);
      expect((curlResult.data as string[])[0]).toContain('https://api.example.com/items');
    });
  });
});
