import { describe, it, expect, beforeAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../../src/server.js';
import { createMockGhlService } from '../fixtures/ghl-data.js';

describe('MCP Server integration', () => {
  let client: Client;

  beforeAll(async () => {
    const mockGhlService = createMockGhlService();
    const server = createServer(mockGhlService as any);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await server.connect(serverTransport);

    client = new Client({ name: 'test-client', version: '1.0.0' });
    await client.connect(clientTransport);
  });

  it('should list exactly 25 tools', async () => {
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(25);
  });

  it('every tool name should start with ghl_', async () => {
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(tool.name).toMatch(/^ghl_/);
    }
  });

  it('every tool should have annotations', async () => {
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(tool.annotations).toBeDefined();
      expect(typeof tool.annotations!.readOnlyHint).toBe('boolean');
      expect(typeof tool.annotations!.destructiveHint).toBe('boolean');
    }
  });

  it('should expose all expected tool names', async () => {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();

    // Contact tools (8)
    expect(names).toContain('ghl_search_contacts');
    expect(names).toContain('ghl_get_contact');
    expect(names).toContain('ghl_create_contact');
    expect(names).toContain('ghl_update_contact');
    expect(names).toContain('ghl_upsert_contact');
    expect(names).toContain('ghl_add_contact_tags');
    expect(names).toContain('ghl_remove_contact_tags');
    expect(names).toContain('ghl_create_contact_note');

    // Opportunity tools (6)
    expect(names).toContain('ghl_get_pipelines');
    expect(names).toContain('ghl_search_opportunities');
    expect(names).toContain('ghl_create_opportunity');
    expect(names).toContain('ghl_update_opportunity');
    expect(names).toContain('ghl_update_opportunity_status');
    expect(names).toContain('ghl_upsert_opportunity');

    // Calendar tools (4)
    expect(names).toContain('ghl_get_calendars');
    expect(names).toContain('ghl_get_free_slots');
    expect(names).toContain('ghl_create_appointment');
    expect(names).toContain('ghl_update_appointment');

    // Conversation tools (4)
    expect(names).toContain('ghl_search_conversations');
    expect(names).toContain('ghl_get_conversation');
    expect(names).toContain('ghl_get_conversation_messages');
    expect(names).toContain('ghl_send_message');

    // Workflow tools (3)
    expect(names).toContain('ghl_get_workflows');
    expect(names).toContain('ghl_add_contact_to_workflow');
    expect(names).toContain('ghl_get_custom_fields');
  });

  it('should list 3 prompts', async () => {
    const { prompts } = await client.listPrompts();
    const names = prompts.map((p) => p.name);
    expect(prompts).toHaveLength(3);
    expect(names).toContain('agency_health_check');
    expect(names).toContain('pipeline_review');
    expect(names).toContain('contact_outreach_plan');
  });

  // --- Contact tool tests ---

  it('ghl_search_contacts should return contacts', async () => {
    const result = await client.callTool({ name: 'ghl_search_contacts', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.total).toBe(3);
    expect(data.contacts).toHaveLength(3);
    expect(data.contacts[0].firstName).toBe('Alice');
  });

  it('ghl_get_contact should return a single contact', async () => {
    const result = await client.callTool({
      name: 'ghl_get_contact',
      arguments: { contactId: 'con_001' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.id).toBe('con_001');
    expect(data.firstName).toBe('Alice');
  });

  it('ghl_create_contact should create and return a contact', async () => {
    const result = await client.callTool({
      name: 'ghl_create_contact',
      arguments: { firstName: 'Test', email: 'test@example.com' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.id).toBeDefined();
  });

  it('ghl_upsert_contact should return contact and isNew flag', async () => {
    const result = await client.callTool({
      name: 'ghl_upsert_contact',
      arguments: { email: 'alice@example.com', firstName: 'Alice' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.contact).toBeDefined();
    expect(typeof data.isNew).toBe('boolean');
  });

  it('ghl_add_contact_tags should return updated tags', async () => {
    const result = await client.callTool({
      name: 'ghl_add_contact_tags',
      arguments: { contactId: 'con_001', tags: ['vip'] },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.tags).toContain('vip');
  });

  // --- Pipeline / Opportunity tool tests ---

  it('ghl_get_pipelines should return pipelines with stages', async () => {
    const result = await client.callTool({ name: 'ghl_get_pipelines', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data).toHaveLength(2);
    expect(data[0].name).toBe('Sales Pipeline');
    expect(data[0].stages).toHaveLength(5);
  });

  it('ghl_search_opportunities should return opportunities', async () => {
    const result = await client.callTool({
      name: 'ghl_search_opportunities',
      arguments: { status: 'open' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.opportunities).toHaveLength(3);
    expect(data.opportunities[0].name).toBe('Acme Corp Website Redesign');
  });

  it('ghl_update_opportunity_status should confirm update', async () => {
    const result = await client.callTool({
      name: 'ghl_update_opportunity_status',
      arguments: { opportunityId: 'opp_001', status: 'won' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.updated).toBe(true);
    expect(data.status).toBe('won');
  });

  // --- Calendar tool tests ---

  it('ghl_get_calendars should return calendars', async () => {
    const result = await client.callTool({ name: 'ghl_get_calendars', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data).toHaveLength(2);
    expect(data[0].name).toBe('Discovery Calls');
  });

  it('ghl_get_free_slots should return availability', async () => {
    const result = await client.callTool({
      name: 'ghl_get_free_slots',
      arguments: { calendarId: 'cal_001', startDate: '2024-04-01', endDate: '2024-04-02' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data['2024-04-01'].slots).toHaveLength(5);
  });

  // --- Conversation tool tests ---

  it('ghl_search_conversations should return conversations', async () => {
    const result = await client.callTool({ name: 'ghl_search_conversations', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.total).toBe(2);
    expect(data.conversations).toHaveLength(2);
  });

  it('ghl_get_conversation_messages should return messages', async () => {
    const result = await client.callTool({
      name: 'ghl_get_conversation_messages',
      arguments: { conversationId: 'conv_001' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.messages).toHaveLength(2);
    expect(data.messages[0].direction).toBe('outbound');
  });

  it('ghl_send_message should return conversation and message IDs', async () => {
    const result = await client.callTool({
      name: 'ghl_send_message',
      arguments: { type: 'SMS', contactId: 'con_001', message: 'Hello!' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.conversationId).toBeDefined();
    expect(data.messageId).toBeDefined();
  });

  // --- Workflow tool tests ---

  it('ghl_get_workflows should return workflows', async () => {
    const result = await client.callTool({ name: 'ghl_get_workflows', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data).toHaveLength(2);
    expect(data[0].name).toBe('New Lead Nurture');
  });

  it('ghl_add_contact_to_workflow should confirm enrollment', async () => {
    const result = await client.callTool({
      name: 'ghl_add_contact_to_workflow',
      arguments: { contactId: 'con_001', workflowId: 'wf_001' },
    });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data.enrolled).toBe(true);
  });

  it('ghl_get_custom_fields should return field definitions', async () => {
    const result = await client.callTool({ name: 'ghl_get_custom_fields', arguments: {} });
    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    const data = JSON.parse(content[0]!.text);
    expect(data).toHaveLength(2);
    expect(data[0].name).toBe('Industry');
  });
});
