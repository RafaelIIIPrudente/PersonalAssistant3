// This file provides sample data structure for development reference
// Note: The actual app uses real data from the backend API

export interface MockEmail {
  id: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  content: string;
  priority: "high" | "medium" | "low";
  category: string;
  isRead: boolean;
  hasAiDraft: boolean;
  hasMeeting: boolean;
  receivedAt: string;
}

export interface MockCalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees?: string[];
  isAiGenerated: boolean;
}

export interface MockAiAction {
  id: string;
  actionType: "draft" | "schedule" | "categorize" | "prioritize";
  description: string;
  createdAt: string;
  entityId?: string;
}

export interface MockDashboardStats {
  unread: number;
  priority: number;
  scheduled: number;
  total: number;
}

// Sample data structures - not used in production
export const sampleEmails: MockEmail[] = [];
export const sampleEvents: MockCalendarEvent[] = [];
export const sampleActions: MockAiAction[] = [];
