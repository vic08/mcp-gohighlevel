import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GoHighLevelService } from '../services/gohighlevel.service.js';
import { createSuccessResult, handleToolError } from '../middleware/error-handler.js';

export function registerCalendarTools(server: McpServer, ghl: GoHighLevelService): void {
  server.tool(
    'ghl_get_calendars',
    'List all calendars in the location. Use this to discover calendar IDs before checking availability or booking appointments.',
    {},
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async () => {
      try {
        const result = await ghl.getCalendars();
        return createSuccessResult(result.calendars);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_get_free_slots',
    'Check available time slots for a calendar within a date range. Returns slots grouped by date. Use ghl_get_calendars first to find the calendar ID.',
    {
      calendarId: z.string().describe('Calendar ID (from ghl_get_calendars)'),
      startDate: z.string().describe('Start date (YYYY-MM-DD)'),
      endDate: z.string().describe('End date (YYYY-MM-DD)'),
      timezone: z
        .string()
        .optional()
        .describe('IANA timezone for slot times (e.g. America/New_York)'),
    },
    { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ calendarId, startDate, endDate, timezone }) => {
      try {
        const result = await ghl.getFreeSlots(calendarId, startDate, endDate, timezone);
        return createSuccessResult(result);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_create_appointment',
    'Book an appointment on a calendar for a contact. Requires calendar ID, contact ID, and start time. Optionally set title, status, and assigned user.',
    {
      calendarId: z.string().describe('Calendar ID'),
      contactId: z.string().describe('Contact ID to book for'),
      startTime: z.string().describe('Start time in ISO 8601 format (e.g. 2024-01-15T10:00:00Z)'),
      endTime: z.string().optional().describe('End time in ISO 8601 format'),
      title: z.string().optional().describe('Appointment title/subject'),
      appointmentStatus: z
        .enum(['new', 'confirmed'])
        .optional()
        .describe('Initial status (default: new)'),
      assignedUserId: z.string().optional().describe('User ID to assign the appointment to'),
      address: z.string().optional().describe('Meeting address'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async (params) => {
      try {
        const result = await ghl.createAppointment(params);
        return createSuccessResult(result);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );

  server.tool(
    'ghl_update_appointment',
    'Update an existing appointment — reschedule, change status (confirmed, cancelled, showed, noshow), or reassign.',
    {
      eventId: z.string().describe('The appointment/event ID to update'),
      title: z.string().optional().describe('New title'),
      startTime: z.string().optional().describe('New start time (ISO 8601)'),
      endTime: z.string().optional().describe('New end time (ISO 8601)'),
      appointmentStatus: z
        .enum(['new', 'confirmed', 'cancelled', 'showed', 'noshow'])
        .optional()
        .describe('New appointment status'),
      assignedUserId: z.string().optional().describe('Reassign to a different user'),
      address: z.string().optional().describe('Update meeting address'),
    },
    { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async ({ eventId, ...data }) => {
      try {
        const filtered = Object.fromEntries(
          Object.entries(data).filter(([, v]) => v !== undefined),
        );
        const result = await ghl.updateAppointment(eventId, filtered);
        return createSuccessResult(result);
      } catch (error) {
        return handleToolError(error);
      }
    },
  );
}
