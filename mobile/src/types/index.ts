export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Email {
  id: string;
  userId: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  content: string;
  priority: "high" | "medium" | "low";
  category: "inbox" | "meetings" | "updates" | "action_items";
  isRead: boolean;
  hasAiDraft: boolean;
  aiDraftContent?: string;
  hasMeeting: boolean;
  meetingData?: any;
  receivedAt: string;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees?: string[];
  isAiGenerated: boolean;
  sourceEmailId?: string;
  createdAt: string;
}

export interface AiAction {
  id: string;
  userId: string;
  actionType: "draft" | "categorize" | "schedule" | "prioritize";
  description: string;
  entityId?: string;
  createdAt: string;
}

export interface DashboardStats {
  unread: number;
  priority: number;
  scheduled: number;
  total: number;
}