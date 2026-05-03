import type {
  GhlContact,
  GhlNote,
  GhlTask,
  GhlOpportunity,
  GhlPipeline,
  GhlCalendar,
  GhlCalendarEvent,
  GhlConversation,
  GhlMessage,
  GhlWorkflow,
  GhlCustomField,
  GhlPaginationMeta,
} from '../types/index.js';

const BASE_URL = 'https://services.leadconnectorhq.com';

export class GoHighLevelService {
  private apiKey: string;
  private locationId: string;

  constructor(apiKey: string, locationId: string) {
    this.apiKey = apiKey;
    this.locationId = locationId;
  }

  private async request<T>(
    method: string,
    path: string,
    options?: {
      body?: unknown;
      query?: Record<string, string | undefined>;
      version?: string;
    },
  ): Promise<T> {
    const url = new URL(path, BASE_URL);
    if (options?.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value !== undefined) url.searchParams.set(key, value);
      }
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      Version: options?.version ?? '2021-07-28',
    };

    const res = await fetch(url.toString(), {
      method,
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = new Error(`GHL API ${res.status}: ${text || res.statusText}`);
      (err as Error & { statusCode: number }).statusCode = res.status;
      throw err;
    }

    return res.json() as Promise<T>;
  }

  getLocationId(): string {
    return this.locationId;
  }

  // --- Contacts ---

  async searchContacts(params: {
    query?: string;
    limit?: number;
    startAfterId?: string;
    filters?: Record<string, unknown>;
  }): Promise<{ contacts: GhlContact[]; total: number }> {
    return this.request('POST', '/contacts/search', {
      body: {
        locationId: this.locationId,
        query: params.query,
        pageLimit: params.limit ?? 20,
        startAfterId: params.startAfterId,
        ...params.filters,
      },
    });
  }

  async getContact(contactId: string): Promise<{ contact: GhlContact }> {
    return this.request('GET', `/contacts/${contactId}`);
  }

  async createContact(data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    tags?: string[];
    source?: string;
    assignedTo?: string;
    address1?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    website?: string;
    timezone?: string;
  }): Promise<{ contact: GhlContact }> {
    return this.request('POST', '/contacts/', {
      body: { locationId: this.locationId, ...data },
    });
  }

  async updateContact(
    contactId: string,
    data: Record<string, unknown>,
  ): Promise<{ contact: GhlContact }> {
    return this.request('PUT', `/contacts/${contactId}`, { body: data });
  }

  async upsertContact(data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    tags?: string[];
    source?: string;
    assignedTo?: string;
  }): Promise<{ contact: GhlContact; new: boolean }> {
    return this.request('POST', '/contacts/upsert', {
      body: { locationId: this.locationId, ...data },
    });
  }

  async addContactTags(contactId: string, tags: string[]): Promise<{ tags: string[] }> {
    return this.request('POST', `/contacts/${contactId}/tags`, {
      body: { tags },
    });
  }

  async removeContactTags(contactId: string, tags: string[]): Promise<{ tags: string[] }> {
    return this.request('DELETE', `/contacts/${contactId}/tags`, {
      body: { tags },
    });
  }

  async getContactNotes(contactId: string): Promise<{ notes: GhlNote[] }> {
    return this.request('GET', `/contacts/${contactId}/notes`);
  }

  async createContactNote(contactId: string, body: string): Promise<{ note: GhlNote }> {
    return this.request('POST', `/contacts/${contactId}/notes`, {
      body: { body },
    });
  }

  async getContactTasks(contactId: string): Promise<{ tasks: GhlTask[] }> {
    return this.request('GET', `/contacts/${contactId}/tasks`);
  }

  async createContactTask(
    contactId: string,
    data: { title: string; body?: string; dueDate?: string; assignedTo?: string },
  ): Promise<{ task: GhlTask }> {
    return this.request('POST', `/contacts/${contactId}/tasks`, { body: data });
  }

  // --- Opportunities / Pipelines ---

  async getPipelines(): Promise<{ pipelines: GhlPipeline[] }> {
    return this.request('GET', '/opportunities/pipelines', {
      query: { locationId: this.locationId },
    });
  }

  async searchOpportunities(params: {
    pipelineId?: string;
    stageId?: string;
    status?: string;
    query?: string;
    assignedTo?: string;
    contactId?: string;
    limit?: number;
    page?: number;
  }): Promise<{ opportunities: GhlOpportunity[]; meta: GhlPaginationMeta }> {
    return this.request('GET', '/opportunities/search', {
      query: {
        location_id: this.locationId,
        pipeline_id: params.pipelineId,
        pipeline_stage_id: params.stageId,
        status: params.status ?? 'all',
        q: params.query,
        assigned_to: params.assignedTo,
        contact_id: params.contactId,
        limit: String(params.limit ?? 20),
        page: params.page !== undefined ? String(params.page) : undefined,
      },
    });
  }

  async getOpportunity(opportunityId: string): Promise<{ opportunity: GhlOpportunity }> {
    return this.request('GET', `/opportunities/${opportunityId}`);
  }

  async createOpportunity(data: {
    name: string;
    pipelineId: string;
    pipelineStageId: string;
    contactId: string;
    status?: string;
    monetaryValue?: number;
    assignedTo?: string;
  }): Promise<{ opportunity: GhlOpportunity }> {
    return this.request('POST', '/opportunities/', {
      body: { locationId: this.locationId, ...data },
    });
  }

  async updateOpportunity(
    opportunityId: string,
    data: Record<string, unknown>,
  ): Promise<{ opportunity: GhlOpportunity }> {
    return this.request('PUT', `/opportunities/${opportunityId}`, { body: data });
  }

  async updateOpportunityStatus(
    opportunityId: string,
    status: string,
  ): Promise<{ succeded: boolean }> {
    return this.request('PUT', `/opportunities/${opportunityId}/status`, {
      body: { status },
    });
  }

  async upsertOpportunity(data: {
    name: string;
    pipelineId: string;
    pipelineStageId: string;
    contactId: string;
    status?: string;
    monetaryValue?: number;
    assignedTo?: string;
  }): Promise<{ opportunity: GhlOpportunity; new: boolean }> {
    return this.request('POST', '/opportunities/upsert', {
      body: { locationId: this.locationId, ...data },
    });
  }

  // --- Calendars ---

  async getCalendars(): Promise<{ calendars: GhlCalendar[] }> {
    return this.request('GET', '/calendars/', {
      query: { locationId: this.locationId },
    });
  }

  async getFreeSlots(
    calendarId: string,
    startDate: string,
    endDate: string,
    timezone?: string,
  ): Promise<Record<string, { slots: string[] }>> {
    return this.request('GET', `/calendars/${calendarId}/free-slots`, {
      query: { startDate, endDate, timezone },
    });
  }

  async getCalendarEvents(
    startTime: string,
    endTime: string,
    calendarId?: string,
  ): Promise<{ events: GhlCalendarEvent[] }> {
    return this.request('GET', '/calendars/events', {
      query: {
        locationId: this.locationId,
        startTime,
        endTime,
        calendarId,
      },
    });
  }

  async createAppointment(data: {
    calendarId: string;
    contactId: string;
    startTime: string;
    endTime?: string;
    title?: string;
    appointmentStatus?: string;
    assignedUserId?: string;
    address?: string;
  }): Promise<GhlCalendarEvent> {
    return this.request('POST', '/calendars/events/appointments', {
      body: { locationId: this.locationId, ...data },
    });
  }

  async updateAppointment(
    eventId: string,
    data: Record<string, unknown>,
  ): Promise<GhlCalendarEvent> {
    return this.request('PUT', `/calendars/events/appointments/${eventId}`, {
      body: data,
    });
  }

  // --- Conversations ---

  async searchConversations(params: {
    query?: string;
    contactId?: string;
    assignedTo?: string;
    status?: string;
    limit?: number;
  }): Promise<{ conversations: GhlConversation[]; total: number }> {
    return this.request('GET', '/conversations/search', {
      query: {
        locationId: this.locationId,
        query: params.query,
        contactId: params.contactId,
        assignedTo: params.assignedTo,
        status: params.status,
        limit: params.limit !== undefined ? String(params.limit) : undefined,
      },
      version: '2021-04-15',
    });
  }

  async getConversation(conversationId: string): Promise<{ conversation: GhlConversation }> {
    return this.request('GET', `/conversations/${conversationId}`, {
      version: '2021-04-15',
    });
  }

  async getConversationMessages(
    conversationId: string,
    limit?: number,
  ): Promise<{ messages: GhlMessage[]; lastMessageId?: string }> {
    return this.request('GET', `/conversations/${conversationId}/messages`, {
      query: { limit: limit !== undefined ? String(limit) : undefined },
      version: '2021-04-15',
    });
  }

  async sendMessage(data: {
    type: string;
    contactId: string;
    message?: string;
    subject?: string;
    html?: string;
  }): Promise<{ conversationId: string; messageId: string }> {
    return this.request('POST', '/conversations/messages', {
      body: data,
      version: '2021-04-15',
    });
  }

  // --- Workflows ---

  async getWorkflows(): Promise<{ workflows: GhlWorkflow[] }> {
    return this.request('GET', '/workflows/', {
      query: { locationId: this.locationId },
    });
  }

  async addContactToWorkflow(
    contactId: string,
    workflowId: string,
  ): Promise<{ succeded: boolean }> {
    return this.request('POST', `/contacts/${contactId}/workflow/${workflowId}`, {
      body: {},
    });
  }

  // --- Location / Discovery ---

  async getCustomFields(): Promise<{ customFields: GhlCustomField[] }> {
    return this.request('GET', `/locations/${this.locationId}/customFields`);
  }

  async getLocationTags(): Promise<{ tags: Array<{ name: string; id: string }> }> {
    return this.request('GET', `/locations/${this.locationId}/tags`);
  }
}
