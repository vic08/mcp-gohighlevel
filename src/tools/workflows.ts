import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoHighLevelService } from '../services/gohighlevel.service.js';
import { createSuccessResult, handleToolError } from '../middleware/error-handler.js';

export function registerWorkflowTools(server: McpServer, ghl: GoHighLevelService): void {
  server.tool(
    'ghl_get_workflows',
    'List all workflows in the location. Use this to discover workflow IDs before adding contacts to automations.',
    {},
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async () => {
      try {
        const result = await ghl.getWorkflows();
        return createSuccessResult(result.workflows);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_add_contact_to_workflow',
    'Add a contact to a workflow, triggering its automation sequence. Use ghl_get_workflows to find the workflow ID first.',
    {
      contactId: z.string().describe('The contact ID to enroll'),
      workflowId: z.string().describe('The workflow ID to add the contact to'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ contactId, workflowId }) => {
      try {
        await ghl.addContactToWorkflow(contactId, workflowId);
        return createSuccessResult({ contactId, workflowId, enrolled: true });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_get_custom_fields',
    'List all custom fields defined for the location. Returns field names, keys, data types, and IDs. Essential for understanding custom data before creating or updating contacts.',
    {},
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async () => {
      try {
        const result = await ghl.getCustomFields();
        return createSuccessResult(result.customFields);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );
}
