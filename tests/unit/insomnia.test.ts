import { describe, it, expect } from 'vitest';
import { insomnia } from '../../src/index';
import insomniaFixture from '../fixtures/insomnia-export.json';

describe('Insomnia Converter', () => {
  describe('toAta', () => {
    it('should convert Insomnia export to ATA format', () => {
      const result = insomnia.toAta(insomniaFixture);
      expect(result.success).toBe(true);
      expect(result.data!.itemName).toBe('My API');
    });

    it('should preserve folder structure', () => {
      const result = insomnia.toAta(insomniaFixture);
      expect(result.data!.folders).toHaveLength(1);
      expect(result.data!.folders![0].itemName).toBe('Users');
      expect(result.data!.folders![0].requests).toHaveLength(2);
    });

    it('should handle top-level requests', () => {
      const result = insomnia.toAta(insomniaFixture);
      expect(result.data!.requests).toHaveLength(1);
      expect(result.data!.requests![0].itemName).toBe('Health');
    });

    it('should preserve request details', () => {
      const result = insomnia.toAta(insomniaFixture);
      const postReq = result.data!.folders![0].requests![1];
      expect(postReq.requestData.reqMethod).toBe('POST');
      expect(postReq.requestData.reqBody!.reqData).toContain('John');
    });
  });
});
