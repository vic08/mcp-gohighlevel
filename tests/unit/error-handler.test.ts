import { describe, it, expect } from 'vitest';
import {
  createSuccessResult,
  createErrorResult,
  handleToolError,
} from '../../src/middleware/error-handler.js';

describe('error-handler', () => {
  describe('createSuccessResult', () => {
    it('should wrap data in MCP text content', () => {
      const result = createSuccessResult({ foo: 'bar', count: 42 });
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0]!.type).toBe('text');

      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.foo).toBe('bar');
      expect(parsed.count).toBe(42);
    });

    it('should pretty-print JSON with 2-space indent', () => {
      const result = createSuccessResult({ a: 1 });
      expect(result.content[0]!.text).toContain('\n');
      expect(result.content[0]!.text).toContain('  ');
    });
  });

  describe('createErrorResult', () => {
    it('should return isError true', () => {
      const result = createErrorResult('TEST_ERROR', 'Something broke');
      expect(result.isError).toBe(true);
    });

    it('should include error code and message', () => {
      const result = createErrorResult('AUTH_FAIL', 'Bad key');
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('AUTH_FAIL');
      expect(parsed.message).toBe('Bad key');
    });

    it('should include retryAfter when provided', () => {
      const result = createErrorResult('RATE_LIMIT', 'Too fast', 10);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.retryAfter).toBe(10);
    });

    it('should omit retryAfter when not provided', () => {
      const result = createErrorResult('NOT_FOUND', 'Missing');
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.retryAfter).toBeUndefined();
    });
  });

  describe('handleToolError', () => {
    it('should handle 401 as INVALID_API_KEY', () => {
      const err = new Error('Unauthorized') as Error & { statusCode: number };
      err.statusCode = 401;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('INVALID_API_KEY');
    });

    it('should handle 403 as PERMISSION_DENIED', () => {
      const err = new Error('Forbidden') as Error & { statusCode: number };
      err.statusCode = 403;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('PERMISSION_DENIED');
    });

    it('should handle 404 as NOT_FOUND', () => {
      const err = new Error('Contact not found') as Error & { statusCode: number };
      err.statusCode = 404;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('NOT_FOUND');
      expect(parsed.message).toContain('Contact not found');
    });

    it('should handle 422 as VALIDATION_ERROR', () => {
      const err = new Error('Invalid email') as Error & { statusCode: number };
      err.statusCode = 422;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('VALIDATION_ERROR');
    });

    it('should handle 429 with retryAfter', () => {
      const err = new Error('Rate limited') as Error & { statusCode: number };
      err.statusCode = 429;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('RATE_LIMIT_EXCEEDED');
      expect(parsed.retryAfter).toBe(10);
    });

    it('should handle generic Error as INTERNAL_ERROR', () => {
      const result = handleToolError(new Error('Something went wrong'));
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('INTERNAL_ERROR');
      expect(parsed.message).toBe('Something went wrong');
    });

    it('should handle non-Error values', () => {
      const result = handleToolError('string error');
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('INTERNAL_ERROR');
      expect(parsed.message).toBe('An unexpected error occurred');
    });

    it('should handle unknown status codes as GHL_API_ERROR', () => {
      const err = new Error('Server error') as Error & { statusCode: number };
      err.statusCode = 500;
      const result = handleToolError(err);
      const parsed = JSON.parse(result.content[0]!.text);
      expect(parsed.error).toBe('GHL_API_ERROR');
    });
  });
});
