import { describe, it, expect } from 'vitest';
import { har } from '../../src/index';
import harFixture from '../fixtures/har-log.json';

describe('HAR Converter', () => {
  describe('toAta', () => {
    it('should convert HAR entries to ATA requests', () => {
      const result = har.toAta(harFixture);
      expect(result.success).toBe(true);
      expect(result.data!.requests).toHaveLength(2);
    });

    it('should preserve HTTP methods', () => {
      const result = har.toAta(harFixture);
      expect(result.data!.requests![0].requestData.reqMethod).toBe('GET');
      expect(result.data!.requests![1].requestData.reqMethod).toBe('POST');
    });

    it('should preserve headers', () => {
      const result = har.toAta(harFixture);
      const getReq = result.data!.requests![0];
      expect(getReq.requestData.reqHeaders![0].key).toBe('Accept');
    });

    it('should preserve query parameters', () => {
      const result = har.toAta(harFixture);
      const getReq = result.data!.requests![0];
      expect(getReq.requestData.reqParams![0].key).toBe('page');
    });

    it('should preserve POST body', () => {
      const result = har.toAta(harFixture);
      const postReq = result.data!.requests![1];
      expect(postReq.requestData.reqBody!.reqData).toContain('Jane');
    });

    it('should return error for invalid input', () => {
      const result = har.toAta({ something: 'wrong' });
      expect(result.success).toBe(false);
    });
  });
});
