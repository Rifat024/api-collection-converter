import { describe, it, expect } from 'vitest';
import { graphql } from '../../src/index';
import graphqlFixture from '../fixtures/graphql-introspection.json';

describe('GraphQL Converter', () => {
  describe('toAta', () => {
    it('should convert introspection to ATA format', () => {
      const result = graphql.toAta(graphqlFixture);
      expect(result.success).toBe(true);
      expect(result.data!.itemName).toBe('GraphQL Import');
    });

    it('should create folders for queries and mutations', () => {
      const result = graphql.toAta(graphqlFixture);
      expect(result.data!.folders).toHaveLength(2);
      expect(result.data!.folders![0].itemName).toBe('Queries');
      expect(result.data!.folders![1].itemName).toBe('Mutations');
    });

    it('should create requests for each query field', () => {
      const result = graphql.toAta(graphqlFixture);
      const queries = result.data!.folders![0].requests!;
      expect(queries).toHaveLength(2);
      expect(queries[0].itemName).toBe('users');
      expect(queries[1].itemName).toBe('user');
    });

    it('should create requests for each mutation field', () => {
      const result = graphql.toAta(graphqlFixture);
      const mutations = result.data!.folders![1].requests!;
      expect(mutations).toHaveLength(1);
      expect(mutations[0].itemName).toBe('createUser');
    });

    it('should generate GraphQL query body with variables', () => {
      const result = graphql.toAta(graphqlFixture);
      const usersReq = result.data!.folders![0].requests![0];
      const body = JSON.parse(usersReq.requestData.reqBody!.reqData);
      expect(body).toHaveProperty('query');
      expect(body).toHaveProperty('variables');
      expect(body.query).toContain('users');
    });

    it('should use POST method for all GraphQL requests', () => {
      const result = graphql.toAta(graphqlFixture);
      const allReqs = result.data!.folders!.flatMap(f => f.requests || []);
      expect(allReqs.every(r => r.requestData.reqMethod === 'POST')).toBe(true);
    });
  });
});
