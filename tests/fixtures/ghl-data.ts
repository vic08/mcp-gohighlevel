import { vi } from 'vitest';
import type { GoHighLevelService } from '../../src/services/gohighlevel.service.js';

// --- Mock Contacts ---

export const MOCK_CONTACTS = [
  {
    id: 'con_001',
    locationId: 'loc_test',
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice@example.com',
    phone: '+15551234567',
    companyName: 'Acme Corp',
    tags: ['lead', 'website'],
    source: 'website',
    dateAdded: '2024-01-15T10:00:00Z',
  },
  {
    id: 'con_002',
    locationId: 'loc_test',
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob@example.com',
    phone: '+15559876543',
    companyName: 'Smith LLC',
    tags: ['customer', 'referral'],
    source: 'referral',
    dateAdded: '2024-02-20T14:30:00Z',
  },
  {
    id: 'con_003',
    locationId: 'loc_test',
    firstName: 'Carol',
    lastName: 'Williams',
    email: 'carol@example.com',
    phone: '+15555551234',
    companyName: 'Williams & Co',
    tags: ['lead'],
    source: 'facebook',
    dateAdded: '2024-03-10T09:15:00Z',
  },
];

// --- Mock Pipelines ---

export const MOCK_PIPELINES = [
  {
    id: 'pipe_001',
    name: 'Sales Pipeline',
    locationId: 'loc_test',
    stages: [
      { id: 'stage_001', name: 'New Lead', position: 0 },
      { id: 'stage_002', name: 'Qualified', position: 1 },
      { id: 'stage_003', name: 'Proposal Sent', position: 2 },
      { id: 'stage_004', name: 'Negotiation', position: 3 },
      { id: 'stage_005', name: 'Closed Won', position: 4 },
    ],
  },
  {
    id: 'pipe_002',
    name: 'Onboarding',
    locationId: 'loc_test',
    stages: [
      { id: 'stage_010', name: 'Welcome', position: 0 },
      { id: 'stage_011', name: 'Setup', position: 1 },
      { id: 'stage_012', name: 'Training', position: 2 },
      { id: 'stage_013', name: 'Complete', position: 3 },
    ],
  },
];

// --- Mock Opportunities ---

export const MOCK_OPPORTUNITIES = [
  {
    id: 'opp_001',
    name: 'Acme Corp Website Redesign',
    monetaryValue: 15000,
    pipelineId: 'pipe_001',
    pipelineStageId: 'stage_002',
    status: 'open',
    contactId: 'con_001',
    assignedTo: 'user_001',
    createdAt: '2024-02-01T10:00:00Z',
  },
  {
    id: 'opp_002',
    name: 'Smith LLC SEO Campaign',
    monetaryValue: 5000,
    pipelineId: 'pipe_001',
    pipelineStageId: 'stage_003',
    status: 'open',
    contactId: 'con_002',
    assignedTo: 'user_001',
    createdAt: '2024-02-15T14:00:00Z',
  },
  {
    id: 'opp_003',
    name: 'Williams & Co Social Media',
    monetaryValue: 3000,
    pipelineId: 'pipe_001',
    pipelineStageId: 'stage_001',
    status: 'open',
    contactId: 'con_003',
    createdAt: '2024-03-10T09:30:00Z',
  },
];

// --- Mock Calendars ---

export const MOCK_CALENDARS = [
  {
    id: 'cal_001',
    name: 'Discovery Calls',
    locationId: 'loc_test',
    isActive: true,
  },
  {
    id: 'cal_002',
    name: 'Strategy Sessions',
    locationId: 'loc_test',
    isActive: true,
  },
];

// --- Mock Calendar Events ---

export const MOCK_EVENTS = [
  {
    id: 'evt_001',
    calendarId: 'cal_001',
    locationId: 'loc_test',
    contactId: 'con_001',
    title: 'Discovery call with Alice',
    appointmentStatus: 'confirmed',
    startTime: '2024-04-01T10:00:00Z',
    endTime: '2024-04-01T10:30:00Z',
  },
];

// --- Mock Free Slots ---

export const MOCK_FREE_SLOTS = {
  '2024-04-01': { slots: ['09:00', '10:00', '11:00', '14:00', '15:00'] },
  '2024-04-02': { slots: ['09:00', '10:00', '13:00', '14:00'] },
};

// --- Mock Conversations ---

export const MOCK_CONVERSATIONS = [
  {
    id: 'conv_001',
    contactId: 'con_001',
    locationId: 'loc_test',
    lastMessageBody: 'Thanks for following up!',
    lastMessageType: 'SMS',
    unreadCount: 0,
    fullName: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '+15551234567',
    lastMessageDate: '2024-03-25T16:00:00Z',
  },
  {
    id: 'conv_002',
    contactId: 'con_002',
    locationId: 'loc_test',
    lastMessageBody: 'Can we schedule a call?',
    lastMessageType: 'Email',
    unreadCount: 1,
    fullName: 'Bob Smith',
    email: 'bob@example.com',
    phone: '+15559876543',
    lastMessageDate: '2024-03-26T09:00:00Z',
  },
];

// --- Mock Messages ---

export const MOCK_MESSAGES = [
  {
    id: 'msg_001',
    type: 1,
    direction: 'outbound',
    status: 'delivered',
    contentType: 'text/plain',
    body: 'Hi Alice, just checking in!',
    dateAdded: '2024-03-25T15:00:00Z',
    conversationId: 'conv_001',
    contactId: 'con_001',
  },
  {
    id: 'msg_002',
    type: 1,
    direction: 'inbound',
    status: 'delivered',
    contentType: 'text/plain',
    body: 'Thanks for following up!',
    dateAdded: '2024-03-25T16:00:00Z',
    conversationId: 'conv_001',
    contactId: 'con_001',
  },
];

// --- Mock Workflows ---

export const MOCK_WORKFLOWS = [
  {
    id: 'wf_001',
    name: 'New Lead Nurture',
    status: 'active',
    locationId: 'loc_test',
  },
  {
    id: 'wf_002',
    name: 'Onboarding Sequence',
    status: 'active',
    locationId: 'loc_test',
  },
];

// --- Mock Custom Fields ---

export const MOCK_CUSTOM_FIELDS = [
  {
    id: 'cf_001',
    name: 'Industry',
    fieldKey: 'contact.industry',
    dataType: 'TEXT',
    position: 0,
  },
  {
    id: 'cf_002',
    name: 'Annual Revenue',
    fieldKey: 'contact.annual_revenue',
    dataType: 'MONETARY',
    position: 1,
  },
];

// --- Mock Notes ---

export const MOCK_NOTES = [
  {
    id: 'note_001',
    body: 'Interested in website redesign. Budget ~$15k.',
    dateAdded: '2024-02-01T10:30:00Z',
    contactId: 'con_001',
  },
];

// --- Mock GHL Service Factory ---

export function createMockGhlService(): {
  [K in keyof GoHighLevelService]: ReturnType<typeof vi.fn>;
} {
  return {
    getLocationId: vi.fn().mockReturnValue('loc_test'),
    searchContacts: vi.fn().mockResolvedValue({ contacts: MOCK_CONTACTS, total: 3 }),
    getContact: vi.fn().mockResolvedValue({ contact: MOCK_CONTACTS[0] }),
    createContact: vi.fn().mockResolvedValue({ contact: MOCK_CONTACTS[0] }),
    updateContact: vi.fn().mockResolvedValue({ contact: MOCK_CONTACTS[0] }),
    upsertContact: vi.fn().mockResolvedValue({ contact: MOCK_CONTACTS[0], new: true }),
    addContactTags: vi.fn().mockResolvedValue({ tags: ['lead', 'website', 'vip'] }),
    removeContactTags: vi.fn().mockResolvedValue({ tags: ['lead'] }),
    getContactNotes: vi.fn().mockResolvedValue({ notes: MOCK_NOTES }),
    createContactNote: vi.fn().mockResolvedValue({ note: MOCK_NOTES[0] }),
    getContactTasks: vi.fn().mockResolvedValue({ tasks: [] }),
    createContactTask: vi
      .fn()
      .mockResolvedValue({ task: { id: 'task_001', title: 'Follow up', completed: false } }),
    getPipelines: vi.fn().mockResolvedValue({ pipelines: MOCK_PIPELINES }),
    searchOpportunities: vi
      .fn()
      .mockResolvedValue({ opportunities: MOCK_OPPORTUNITIES, meta: { total: 3 } }),
    getOpportunity: vi.fn().mockResolvedValue({ opportunity: MOCK_OPPORTUNITIES[0] }),
    createOpportunity: vi.fn().mockResolvedValue({ opportunity: MOCK_OPPORTUNITIES[0] }),
    updateOpportunity: vi.fn().mockResolvedValue({ opportunity: MOCK_OPPORTUNITIES[0] }),
    updateOpportunityStatus: vi.fn().mockResolvedValue({ succeded: true }),
    upsertOpportunity: vi.fn().mockResolvedValue({ opportunity: MOCK_OPPORTUNITIES[0], new: true }),
    getCalendars: vi.fn().mockResolvedValue({ calendars: MOCK_CALENDARS }),
    getFreeSlots: vi.fn().mockResolvedValue(MOCK_FREE_SLOTS),
    getCalendarEvents: vi.fn().mockResolvedValue({ events: MOCK_EVENTS }),
    createAppointment: vi.fn().mockResolvedValue(MOCK_EVENTS[0]),
    updateAppointment: vi.fn().mockResolvedValue(MOCK_EVENTS[0]),
    searchConversations: vi.fn().mockResolvedValue({ conversations: MOCK_CONVERSATIONS, total: 2 }),
    getConversation: vi.fn().mockResolvedValue({ conversation: MOCK_CONVERSATIONS[0] }),
    getConversationMessages: vi.fn().mockResolvedValue({ messages: MOCK_MESSAGES }),
    sendMessage: vi.fn().mockResolvedValue({ conversationId: 'conv_001', messageId: 'msg_003' }),
    getWorkflows: vi.fn().mockResolvedValue({ workflows: MOCK_WORKFLOWS }),
    addContactToWorkflow: vi.fn().mockResolvedValue({ succeded: true }),
    getCustomFields: vi.fn().mockResolvedValue({ customFields: MOCK_CUSTOM_FIELDS }),
    getLocationTags: vi.fn().mockResolvedValue({ tags: [{ name: 'lead', id: 'tag_001' }] }),
  } as any;
}
