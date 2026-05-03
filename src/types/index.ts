export interface ToolResult {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

export interface McpError {
  error: string;
  message: string;
  retryAfter?: number;
}

// --- GHL API Response Types ---

export interface GhlContact {
  id: string;
  locationId: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  website?: string;
  timezone?: string;
  companyName?: string;
  source?: string;
  tags?: string[];
  customFields?: Array<{ id: string; key?: string; field_value: string }>;
  assignedTo?: string;
  dateAdded?: string;
  dateUpdated?: string;
  dnd?: boolean;
  type?: string;
}

export interface GhlNote {
  id: string;
  body: string;
  userId?: string;
  dateAdded?: string;
  contactId?: string;
}

export interface GhlTask {
  id: string;
  title: string;
  body?: string;
  dueDate?: string;
  completed?: boolean;
  assignedTo?: string;
  contactId?: string;
}

export interface GhlOpportunity {
  id: string;
  name: string;
  monetaryValue?: number;
  pipelineId: string;
  pipelineStageId?: string;
  assignedTo?: string;
  status: string;
  source?: string;
  contactId: string;
  lastStatusChangeAt?: string;
  lastStageChangeAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GhlPipelineStage {
  id: string;
  name: string;
  position: number;
}

export interface GhlPipeline {
  id: string;
  name: string;
  stages: GhlPipelineStage[];
  locationId: string;
}

export interface GhlCalendar {
  id: string;
  name: string;
  locationId: string;
  groupId?: string;
  isActive?: boolean;
}

export interface GhlCalendarEvent {
  id: string;
  calendarId: string;
  locationId: string;
  contactId: string;
  title?: string;
  appointmentStatus?: string;
  assignedUserId?: string;
  address?: string;
  startTime: string;
  endTime: string;
}

export interface GhlConversation {
  id: string;
  contactId: string;
  locationId: string;
  lastMessageBody?: string;
  lastMessageType?: string;
  type?: string;
  unreadCount?: number;
  fullName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  assignedTo?: string;
  lastMessageDate?: string;
  dateAdded?: string;
}

export interface GhlMessage {
  id: string;
  type: number;
  direction: string;
  status: string;
  contentType: string;
  body?: string;
  dateAdded: string;
  conversationId: string;
  contactId: string;
}

export interface GhlWorkflow {
  id: string;
  name: string;
  status?: string;
  locationId: string;
}

export interface GhlCustomField {
  id: string;
  name: string;
  fieldKey: string;
  dataType: string;
  position?: number;
}

export interface GhlPaginationMeta {
  total?: number;
  nextPageUrl?: string;
  startAfterId?: string;
  startAfter?: number;
  currentPage?: number;
}
