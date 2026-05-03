import type { ToolResult, McpError } from '../types/index.js';

export function createErrorResult(code: string, message: string, retryAfter?: number): ToolResult {
  const error: McpError = { error: code, message };
  if (retryAfter !== undefined) error.retryAfter = retryAfter;
  return {
    content: [{ type: 'text', text: JSON.stringify(error) }],
    isError: true,
  };
}

export function createSuccessResult(data: unknown): ToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

export interface GhlApiError {
  statusCode?: number;
  message?: string;
}

export function handleToolError(error: unknown): ToolResult {
  if (error instanceof Error && 'statusCode' in error) {
    const apiError = error as Error & GhlApiError;
    switch (apiError.statusCode) {
      case 401:
        return createErrorResult(
          'INVALID_API_KEY',
          'Invalid GoHighLevel API key. Check your GHL_API_KEY environment variable.',
        );
      case 403:
        return createErrorResult(
          'PERMISSION_DENIED',
          'API key does not have permission for this operation. Check your Private Integration scopes.',
        );
      case 404:
        return createErrorResult('NOT_FOUND', apiError.message ?? 'Resource not found.');
      case 422:
        return createErrorResult(
          'VALIDATION_ERROR',
          apiError.message ?? 'Invalid request parameters.',
        );
      case 429:
        return createErrorResult(
          'RATE_LIMIT_EXCEEDED',
          'GoHighLevel API rate limit reached. Try again in a few seconds.',
          10,
        );
      default:
        return createErrorResult('GHL_API_ERROR', apiError.message ?? 'GoHighLevel API error.');
    }
  }

  if (error instanceof Error) {
    return createErrorResult('INTERNAL_ERROR', error.message);
  }

  return createErrorResult('INTERNAL_ERROR', 'An unexpected error occurred');
}
