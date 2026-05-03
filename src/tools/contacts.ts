import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoHighLevelService } from '../services/gohighlevel.service.js';
import { createSuccessResult, handleToolError } from '../middleware/error-handler.js';

export function registerContactTools(server: McpServer, ghl: GoHighLevelService): void {
  server.tool(
    'ghl_search_contacts',
    'Search and filter contacts in GoHighLevel. Supports text search across name, email, phone, and company. Returns paginated results.',
    {
      query: z.string().optional().describe('Search text (name, email, phone, company)'),
      limit: z.number().optional().describe('Max results to return (default: 20, max: 100)'),
      startAfterId: z.string().optional().describe('Cursor for pagination — ID of last result'),
    },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ query, limit, startAfterId }) => {
      try {
        const result = await ghl.searchContacts({ query, limit, startAfterId });
        return createSuccessResult({
          contacts: result.contacts,
          total: result.total,
          returnedCount: result.contacts.length,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_get_contact',
    'Get full details for a single contact by ID, including tags, custom fields, and assignment.',
    { contactId: z.string().describe('The contact ID to retrieve') },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ contactId }) => {
      try {
        const result = await ghl.getContact(contactId);
        return createSuccessResult(result.contact);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_create_contact',
    'Create a new contact in GoHighLevel. At minimum provide a name or email. Optionally set tags, source, and assignment.',
    {
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      email: z.string().optional().describe('Email address'),
      phone: z.string().optional().describe('Phone number (E.164 format preferred)'),
      companyName: z.string().optional().describe('Company name'),
      tags: z.array(z.string()).optional().describe('Tags to apply'),
      source: z.string().optional().describe('Lead source (e.g. "website", "referral")'),
      assignedTo: z.string().optional().describe('User ID to assign the contact to'),
      address1: z.string().optional().describe('Street address'),
      city: z.string().optional().describe('City'),
      state: z.string().optional().describe('State or province'),
      country: z.string().optional().describe('Country'),
      postalCode: z.string().optional().describe('Postal/ZIP code'),
      website: z.string().optional().describe('Website URL'),
      timezone: z.string().optional().describe('IANA timezone (e.g. America/New_York)'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.createContact(params);
        return createSuccessResult(result.contact);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_update_contact',
    'Update an existing contact. Only provided fields are changed; omitted fields are left as-is.',
    {
      contactId: z.string().describe('The contact ID to update'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      email: z.string().optional().describe('Email address'),
      phone: z.string().optional().describe('Phone number'),
      companyName: z.string().optional().describe('Company name'),
      tags: z.array(z.string()).optional().describe('Replace all tags with this list'),
      source: z.string().optional().describe('Lead source'),
      assignedTo: z.string().optional().describe('User ID to assign to'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ contactId, ...data }) => {
      try {
        const filtered = Object.fromEntries(
          Object.entries(data).filter(([, v]) => v !== undefined),
        );
        const result = await ghl.updateContact(contactId, filtered);
        return createSuccessResult(result.contact);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_upsert_contact',
    'Create a contact if it does not exist, or update it if a match is found by email or phone. Ideal for integrations to avoid duplicates.',
    {
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      email: z.string().optional().describe('Email address (used for dedup matching)'),
      phone: z.string().optional().describe('Phone number (used for dedup matching)'),
      companyName: z.string().optional().describe('Company name'),
      tags: z.array(z.string()).optional().describe('Tags to apply'),
      source: z.string().optional().describe('Lead source'),
      assignedTo: z.string().optional().describe('User ID to assign to'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.upsertContact(params);
        return createSuccessResult({
          contact: result.contact,
          isNew: result.new,
        });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_add_contact_tags',
    'Add one or more tags to a contact. Existing tags are preserved.',
    {
      contactId: z.string().describe('The contact ID'),
      tags: z.array(z.string()).describe('Tags to add'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ contactId, tags }) => {
      try {
        const result = await ghl.addContactTags(contactId, tags);
        return createSuccessResult({ contactId, tags: result.tags });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_remove_contact_tags',
    'Remove one or more tags from a contact.',
    {
      contactId: z.string().describe('The contact ID'),
      tags: z.array(z.string()).describe('Tags to remove'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ contactId, tags }) => {
      try {
        const result = await ghl.removeContactTags(contactId, tags);
        return createSuccessResult({ contactId, tags: result.tags });
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_create_contact_note',
    'Add a note to a contact. Notes are visible in the contact timeline and useful for logging activity or context.',
    {
      contactId: z.string().describe('The contact ID'),
      body: z.string().describe('Note content (plain text or HTML)'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async ({ contactId, body }) => {
      try {
        const result = await ghl.createContactNote(contactId, body);
        return createSuccessResult(result.note);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );
}
