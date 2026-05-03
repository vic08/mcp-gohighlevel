import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoHighLevelService } from '../services/gohighlevel.service.js';
import { createSuccessResult, handleToolError } from '../middleware/error-handler.js';

export function registerOpportunityTools(server: McpServer, ghl: GoHighLevelService): void {
  server.tool(
    'ghl_get_pipelines',
    'List all pipelines and their stages. Use this first to discover pipeline and stage IDs before creating or filtering opportunities.',
    {},
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async () => {
      try {
        const result = await ghl.getPipelines();
        return createSuccessResult(
          result.pipelines.map((p) => ({
            id: p.id,
            name: p.name,
            stages: p.stages.map((s) => ({
              id: s.id,
              name: s.name,
              position: s.position,
            })),
          })),
        );
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_search_opportunities',
    'Search and filter opportunities (deals) by pipeline, stage, status, assignee, or text query. Returns paginated results with pipeline metadata.',
    {
      pipelineId: z.string().optional().describe('Filter by pipeline ID'),
      stageId: z.string().optional().describe('Filter by pipeline stage ID'),
      status: z
        .enum(['open', 'won', 'lost', 'abandoned', 'all'])
        .optional()
        .describe('Filter by deal status (default: all)'),
      query: z.string().optional().describe('Search text across opportunity names'),
      assignedTo: z.string().optional().describe('Filter by assigned user ID'),
      contactId: z.string().optional().describe('Filter by contact ID'),
      limit: z.number().optional().describe('Max results (default: 20)'),
      page: z.number().optional().describe('Page number for pagination'),
    },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.searchOpportunities(params);
        return createSuccessResult({
          opportunities: result.opportunities,
          meta: result.meta,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_create_opportunity',
    'Create a new opportunity (deal) in a pipeline. Requires pipeline ID, stage ID, contact ID, and a name. Use ghl_get_pipelines to find IDs.',
    {
      name: z.string().describe('Opportunity/deal name'),
      pipelineId: z.string().describe('Pipeline ID (from ghl_get_pipelines)'),
      pipelineStageId: z.string().describe('Stage ID (from ghl_get_pipelines)'),
      contactId: z.string().describe('Contact ID to associate with this opportunity'),
      status: z
        .enum(['open', 'won', 'lost', 'abandoned'])
        .optional()
        .describe('Initial status (default: open)'),
      monetaryValue: z.number().optional().describe('Deal value in dollars'),
      assignedTo: z.string().optional().describe('User ID to assign the deal to'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.createOpportunity(params);
        return createSuccessResult(result.opportunity);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_update_opportunity',
    'Update an opportunity — change its name, stage, monetary value, or assignment. Only provided fields are modified.',
    {
      opportunityId: z.string().describe('The opportunity ID to update'),
      name: z.string().optional().describe('New opportunity name'),
      pipelineStageId: z.string().optional().describe('Move to a different stage'),
      monetaryValue: z.number().optional().describe('Update deal value in dollars'),
      assignedTo: z.string().optional().describe('Reassign to a different user'),
      status: z
        .enum(['open', 'won', 'lost', 'abandoned'])
        .optional()
        .describe('Change deal status'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ opportunityId, ...data }) => {
      try {
        const filtered = Object.fromEntries(
          Object.entries(data).filter(([, v]) => v !== undefined),
        );
        const result = await ghl.updateOpportunity(opportunityId, filtered);
        return createSuccessResult(result.opportunity);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_update_opportunity_status',
    'Quick status update for an opportunity — mark a deal as won, lost, or abandoned.',
    {
      opportunityId: z.string().describe('The opportunity ID'),
      status: z.enum(['open', 'won', 'lost', 'abandoned']).describe('New status for the deal'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ opportunityId, status }) => {
      try {
        await ghl.updateOpportunityStatus(opportunityId, status);
        return createSuccessResult({ opportunityId, status, updated: true });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_upsert_opportunity',
    'Create or update an opportunity. If an opportunity already exists for the given pipeline and contact, it is updated. Otherwise a new one is created.',
    {
      name: z.string().describe('Opportunity/deal name'),
      pipelineId: z.string().describe('Pipeline ID'),
      pipelineStageId: z.string().describe('Stage ID'),
      contactId: z.string().describe('Contact ID'),
      status: z
        .enum(['open', 'won', 'lost', 'abandoned'])
        .optional()
        .describe('Deal status (default: open)'),
      monetaryValue: z.number().optional().describe('Deal value in dollars'),
      assignedTo: z.string().optional().describe('User ID to assign to'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.upsertOpportunity(params);
        return createSuccessResult({
          opportunity: result.opportunity,
          isNew: result.new,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );
}
