import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoHighLevelService } from '../services/gohighlevel.service.js';
import { createSuccessResult, handleToolError } from '../middleware/error-handler.js';

export function registerConversationTools(server: McpServer, ghl: GoHighLevelService): void {
  server.tool(
    'ghl_search_conversations',
    'Search conversation threads by text query, contact, assignee, or status. Returns thread summaries with last message preview.',
    {
      query: z.string().optional().describe('Search text across conversations'),
      contactId: z.string().optional().describe('Filter by contact ID'),
      assignedTo: z.string().optional().describe('Filter by assigned user ID'),
      status: z.string().optional().describe('Filter by status'),
      limit: z.number().optional().describe('Max results (default: 20)'),
    },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.searchConversations(params);
        return createSuccessResult({
          conversations: result.conversations,
          total: result.total,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_get_conversation',
    'Get details for a single conversation thread including contact info, last message, and unread count.',
    { conversationId: z.string().describe('The conversation ID') },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ conversationId }) => {
      try {
        const result = await ghl.getConversation(conversationId);
        return createSuccessResult(result.conversation);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_get_conversation_messages',
    'Read messages in a conversation thread. Returns messages in chronological order with direction (inbound/outbound), type, and timestamps.',
    {
      conversationId: z.string().describe('The conversation ID'),
      limit: z.number().optional().describe('Max messages to return (default: 20)'),
    },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ conversationId, limit }) => {
      try {
        const result = await ghl.getConversationMessages(conversationId, limit);
        return createSuccessResult({
          messages: result.messages,
          lastMessageId: result.lastMessageId,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_send_message',
    'Send a message to a contact via SMS, Email, or WhatsApp. For Email, provide subject and html. For SMS/WhatsApp, provide message text.',
    {
      type: z
        .enum(['SMS', 'Email', 'WhatsApp', 'IG', 'FB', 'Custom', 'Live_Chat'])
        .describe('Message channel type'),
      contactId: z.string().describe('Contact ID to send to'),
      message: z.string().optional().describe('Message body (for SMS, WhatsApp, etc.)'),
      subject: z.string().optional().describe('Email subject (required for Email type)'),
      html: z.string().optional().describe('Email HTML body (for Email type)'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    async (params) => {
      try {
        const result = await ghl.sendMessage(params);
        return createSuccessResult(result);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );
}
