import { describe, it, expect } from 'vitest';
import { removeCommentsFromJSON, prepareExportJson } from '../../src/utils/json-utils';
import { dereferenceLocalRefs, resolveJsonPointer } from '../../src/utils/json-ref';
import { buildExampleFromSchema, guessExampleByType } from '../../src/utils/schema-example';
import { parseParts, splitHost, splitPath, mapUrl } from '../../src/utils/url-parser';
import { convertPostmanScriptToAtaScript, convertAtaScriptToPostmanScript } from '../../src/utils/script-converter';
import { generateId } from '../../src/id';

describe('Utilities', () => {
  describe('removeCommentsFromJSON', () => {
    it('should remove single-line comments', () => {
      expect(removeCommentsFromJSON('{ "a": 1 } // comment')).toBe('{ "a": 1 }');
    });

    it('should remove multi-line comments', () => {
      expect(removeCommentsFromJSON('{ "a": /* hello */ 1 }')).toBe('{ "a":  1 }');
    });
  });

  describe('prepareExportJson', () => {
    it('should strip internal DB keys', () => {
      const result = prepareExportJson({ _id: '123', name: 'test', __v: 0, createdAt: 'date' });
      expect(result).toEqual({ name: 'test' });
    });

    it('should handle nested objects', () => {
      const result = prepareExportJson({ name: 'test', items: [{ _id: '1', value: 'a' }] });
      expect(result).toEqual({ name: 'test', items: [{ value: 'a' }] });
    });
  });

  describe('resolveJsonPointer', () => {
    it('should resolve a simple pointer', () => {
      const obj = { a: { b: { c: 42 } } };
      expect(resolveJsonPointer(obj, '/a/b/c')).toBe(42);
    });

    it('should handle tilde-encoded chars', () => {
      const obj = { 'a/b': 1 };
      expect(resolveJsonPointer(obj, '/a~1b')).toBe(1);
    });
  });

  describe('dereferenceLocalRefs', () => {
    it('should resolve $ref pointers', () => {
      const spec = {
        paths: {
          '/test': {
            get: {
              responses: { '200': { $ref: '#/components/responses/OK' } },
            },
          },
        },
        components: {
          responses: {
            OK: { description: 'Success' },
          },
        },
      };
      const result = dereferenceLocalRefs(spec) as any;
      expect(result.paths['/test'].get.responses['200'].description).toBe('Success');
    });
  });

  describe('buildExampleFromSchema', () => {
    it('should build example for object schema', () => {
      const schema = {
        type: 'object',
        properties: {
          name: { type: 'string' },
          age: { type: 'integer' },
        },
      };
      const result = buildExampleFromSchema(schema, {});
      expect(result).toEqual({ name: 'string', age: 0 });
    });

    it('should use example values when available', () => {
      const schema = { type: 'string', example: 'hello' };
      expect(buildExampleFromSchema(schema, {})).toBe('hello');
    });

    it('should handle arrays', () => {
      const schema = { type: 'array', items: { type: 'string' } };
      expect(buildExampleFromSchema(schema, {})).toEqual(['string']);
    });

    it('should resolve $ref', () => {
      const schema = { $ref: '#/definitions/Pet' };
      const root = { definitions: { Pet: { type: 'object', properties: { name: { type: 'string' } } } } };
      expect(buildExampleFromSchema(schema, root)).toEqual({ name: 'string' });
    });
  });

  describe('guessExampleByType', () => {
    it('should return string for string type', () => {
      expect(guessExampleByType({ type: 'string' })).toBe('string');
    });

    it('should return 0 for number type', () => {
      expect(guessExampleByType({ type: 'number' })).toBe(0);
    });

    it('should return false for boolean type', () => {
      expect(guessExampleByType({ type: 'boolean' })).toBe(false);
    });

    it('should return date string for date format', () => {
      expect(guessExampleByType({ type: 'string', format: 'date-time' })).toContain('2025');
    });

    it('should return first enum value', () => {
      expect(guessExampleByType({ type: 'string', enum: ['a', 'b'] })).toBe('a');
    });
  });

  describe('parseParts / URL parsing', () => {
    it('should parse a full URL', () => {
      const result = parseParts('https://api.example.com:8080/v1/users');
      expect(result.protocol).toBe('https');
      expect(result.host).toEqual(['api', 'example', 'com']);
      expect(result.port).toBe('8080');
      expect(result.path).toEqual(['v1', 'users']);
    });

    it('should handle variable hosts', () => {
      const result = parseParts('{{baseUrl}}/users');
      expect(result.host).toEqual(['{{baseUrl}}']);
      expect(result.path).toEqual(['users']);
    });

    it('should handle empty input', () => {
      const result = parseParts('');
      expect(result.host).toEqual([]);
      expect(result.path).toEqual([]);
    });
  });

  describe('mapUrl', () => {
    it('should build Postman URL object', () => {
      const result = mapUrl('https://api.example.com/users');
      expect(result.raw).toBe('https://api.example.com/users');
      expect(result.protocol).toBe('https');
      expect(result.host).toEqual(['api', 'example', 'com']);
      expect(result.path).toEqual(['users']);
    });
  });

  describe('Script conversion', () => {
    it('should convert Postman scripts to ATA', () => {
      const events = [
        { listen: 'prerequest', script: { exec: ['pm.environment.set("key", "val")'] } },
        { listen: 'test', script: { exec: ['pm.test("ok", () => {})'] } },
      ];
      const result = convertPostmanScriptToAtaScript(events);
      expect(result).toBeDefined();
      expect(result!.pre).toContain('ata.environment.set');
      expect(result!.post).toContain('ata.test');
    });

    it('should convert ATA scripts to Postman', () => {
      const scripts = { pre: 'ata.environment.set("key", "val")', post: 'ata.test("ok")' };
      const events = convertAtaScriptToPostmanScript(scripts);
      expect(events).toHaveLength(2);
      expect((events[0] as any).listen).toBe('prerequest');
      expect((events[0] as any).script.exec[0]).toContain('pm.environment.set');
    });

    it('should normalize legacy postman.* calls', () => {
      const events = [
        { listen: 'prerequest', script: { exec: ['postman.setEnvironmentVariable("k", "v")'] } },
      ];
      const result = convertPostmanScriptToAtaScript(events);
      expect(result!.pre).toContain('ata.environment.set');
      expect(result!.pre).not.toContain('postman.');
    });
  });

  describe('generateId', () => {
    it('should generate a valid UUID-like string', () => {
      const id = generateId();
      expect(id).toMatch(/^[0-9a-f-]{36}$/i);
    });

    it('should generate unique IDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => generateId()));
      expect(ids.size).toBe(100);
    });
  });
});
