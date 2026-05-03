import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { GoHighLevelService } from './services/gohighlevel.service.js';
import {
  registerContactTools,
  registerOpportunityTools,
  registerCalendarTools,
  registerConversationTools,
  registerWorkflowTools,
} from './tools/index.js';

export function createServer(ghlService: GoHighLevelService | null | undefined): McpServer {
  const ghl = ghlService ?? new GoHighLevelService('not_configured', 'not_configured');
  const server = new McpServer({
    name: 'mcp-gohighlevel',
    version: '0.1.0',
  });

  // --- Prompts ---

  server.prompt(
    'agency_health_check',
    'Run a full agency health check — pipeline status, active deals, recent conversations, and upcoming appointments',
    {},
    () => ({
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `Run a comprehensive agency health check using the GoHighLevel tools. Follow these steps:

1. Use ghl_get_pipelines to see all pipelines and stages
2. Use ghl_search_opportunities with status "open" to see active deals
3. Use ghl_search_conversations to check recent conversation activity
4. Use ghl_get_calendars followed by checking upcoming events
5. Use ghl_search_contacts to see recent leads (newest contacts)

Summarize findings with:
- Total pipeline value by stage
- Number of open deals and their distribution
- Recent conversation activity and response rates
- Upcoming appointments
- Actionable recommendations for the agency`,
          },
        },
      ],
    }),
  );

  server.prompt(
    'pipeline_review',
    'Deep dive into pipeline performance — deal distribution, stage conversion, and stuck deals',
    {
      pipelineId: z.string().optional().describe('Pipeline ID to review (reviews all if omitted)'),
    },
    ({ pipelineId }) => ({
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `Perform a pipeline performance review${pipelineId ? ` for pipeline ${pipelineId}` : ' across all pipelines'}:

1. Use ghl_get_pipelines to get pipeline structure and stages
2. Use ghl_search_opportunities to get all open deals${pipelineId ? ` in pipeline ${pipelineId}` : ''}
3. For each pipeline, analyze:
   - Deal count and total value per stage
   - Average deal value
   - Deals that may be stuck (no status change recently)
4. Use ghl_search_opportunities with status "won" and "lost" to calculate conversion rates

Provide:
- Pipeline funnel visualization (stage → count → value)
- Conversion rate estimates
- Stuck deal alerts
- Recommendations to improve pipeline velocity`,
          },
        },
      ],
    }),
  );

  server.prompt(
    'contact_outreach_plan',
    'Generate an outreach plan for contacts matching specific criteria — tags, source, or search query',
    {
      query: z.string().optional().describe('Search query to find target contacts'),
      tag: z.string().optional().describe('Tag to filter contacts by'),
    },
    ({ query, tag }) => ({
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `Create a targeted outreach plan:

1. Use ghl_search_contacts to find contacts${query ? ` matching "${query}"` : ''}${tag ? ` with tag "${tag}"` : ''}
2. For the top results, use ghl_get_contact to get full details
3. Check existing conversations with ghl_search_conversations for each contact
4. Check if they have open opportunities with ghl_search_opportunities

Based on this data, create an outreach plan with:
- Contact prioritization (warm vs. cold, deal value potential)
- Suggested message templates for SMS and Email
- Recommended workflow enrollments (list available with ghl_get_workflows)
- Follow-up schedule
- Tags to apply for tracking this campaign`,
          },
        },
      ],
    }),
  );

  // --- Register all tool groups ---
  registerContactTools(server, ghl);
  registerOpportunityTools(server, ghl);
  registerCalendarTools(server, ghl);
  registerConversationTools(server, ghl);
  registerWorkflowTools(server, ghl);

  return server;
}
