import { type User, type InsertUser, type Email, type InsertEmail, type CalendarEvent, type InsertCalendarEvent, type EmailTemplate, type InsertEmailTemplate, type AiAction, type InsertAiAction } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Emails
  getEmails(userId: string): Promise<Email[]>;
  getEmailsByCategory(userId: string, category: string): Promise<Email[]>;
  getEmailsByPriority(userId: string, priority: string): Promise<Email[]>;
  getUnreadEmails(userId: string): Promise<Email[]>;
  getEmail(id: string): Promise<Email | undefined>;
  createEmail(email: InsertEmail): Promise<Email>;
  updateEmail(id: string, updates: Partial<Email>): Promise<Email | undefined>;
  markEmailAsRead(id: string): Promise<void>;

  // Calendar Events
  getCalendarEvents(userId: string): Promise<CalendarEvent[]>;
  getEventsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<CalendarEvent[]>;
  getTodaysEvents(userId: string): Promise<CalendarEvent[]>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | undefined>;
  deleteCalendarEvent(id: string): Promise<void>;

  // Email Templates
  getEmailTemplates(userId: string): Promise<EmailTemplate[]>;
  getEmailTemplatesByCategory(userId: string, category: string): Promise<EmailTemplate[]>;
  createEmailTemplate(template: InsertEmailTemplate): Promise<EmailTemplate>;

  // AI Actions
  getRecentAiActions(userId: string, limit?: number): Promise<AiAction[]>;
  createAiAction(action: InsertAiAction): Promise<AiAction>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private emails: Map<string, Email>;
  private calendarEvents: Map<string, CalendarEvent>;
  private emailTemplates: Map<string, EmailTemplate>;
  private aiActions: Map<string, AiAction>;

  constructor() {
    this.users = new Map();
    this.emails = new Map();
    this.calendarEvents = new Map();
    this.emailTemplates = new Map();
    this.aiActions = new Map();
    
    // Initialize with sample user
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    const sampleUser = await this.createUser({
      username: "sarah_chen",
      password: "password123",
      email: "sarah@company.com",
      name: "Sarah Chen, CEO"
    });

    // Create sample emails
    await this.createEmail({
      userId: sampleUser.id,
      fromEmail: "john@techcorp.com",
      fromName: "John Martinez",
      subject: "Quarterly Review Meeting - Urgent",
      content: "Sarah, we need to reschedule our quarterly review meeting. The board is requesting to move it to next week. Please let me know your availability for Tuesday or Wednesday afternoon.",
      priority: "high",
      category: "meetings",
      isRead: false,
      hasAiDraft: true,
      aiDraftContent: "Hi John, Thank you for reaching out. I'm available on Wednesday afternoon from 2:00 PM to 4:00 PM. Would 2:30 PM work for the quarterly review meeting? Please send the calendar invite once confirmed. Best regards, Sarah",
      hasMeeting: true,
      meetingData: {
        suggestedTimes: ["2024-12-18T14:30:00Z", "2024-12-18T15:00:00Z"],
        attendees: ["john@techcorp.com"],
        location: "Conference Room A"
      }
    });

    await this.createEmail({
      userId: sampleUser.id,
      fromEmail: "anna@marketing.com",
      fromName: "Anna Smith",
      subject: "Q4 Marketing Campaign Proposal",
      content: "Hi Sarah, attached is our Q4 marketing campaign proposal. We're targeting a 25% increase in lead generation through digital channels. The budget requirement is $150K for the quarter.",
      priority: "medium",
      category: "updates",
      isRead: false,
      hasAiDraft: false,
      hasMeeting: false
    });

    await this.createEmail({
      userId: sampleUser.id,
      fromEmail: "hr@company.com",
      fromName: "Team Relations",
      subject: "Team Building Event Planning",
      content: "Hello everyone, we're planning a team building event for next month. Please let us know your preferred dates and activities. We're considering a retreat at the mountain resort.",
      priority: "low",
      category: "updates",
      isRead: false,
      hasAiDraft: false,
      hasMeeting: false
    });

    // Create sample calendar events
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    await this.createCalendarEvent({
      userId: sampleUser.id,
      title: "Quarterly Review with John Martinez",
      description: "Review Q4 performance and discuss strategic plans for Q1",
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 30),
      location: "Conference Room A",
      attendees: ["john@techcorp.com"],
      isAiGenerated: true
    });

    await this.createCalendarEvent({
      userId: sampleUser.id,
      title: "Strategic Planning Session",
      description: "Focus time for strategic planning and roadmap review",
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 15, 0),
      location: "Private office",
      attendees: [],
      isAiGenerated: true
    });

    // Create sample AI actions
    await this.createAiAction({
      userId: sampleUser.id,
      actionType: "draft",
      description: 'Drafted reply: "Re: Quarterly Review Meeting"',
      entityId: Array.from(this.emails.values())[0]?.id
    });

    await this.createAiAction({
      userId: sampleUser.id,
      actionType: "schedule",
      description: "Meeting scheduled from email thread",
      entityId: Array.from(this.calendarEvents.values())[0]?.id
    });

    await this.createAiAction({
      userId: sampleUser.id,
      actionType: "categorize",
      description: "Categorized 8 emails automatically"
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Email methods
  async getEmails(userId: string): Promise<Email[]> {
    return Array.from(this.emails.values())
      .filter(email => email.userId === userId)
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }

  async getEmailsByCategory(userId: string, category: string): Promise<Email[]> {
    return Array.from(this.emails.values())
      .filter(email => email.userId === userId && email.category === category)
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }

  async getEmailsByPriority(userId: string, priority: string): Promise<Email[]> {
    return Array.from(this.emails.values())
      .filter(email => email.userId === userId && email.priority === priority)
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }

  async getUnreadEmails(userId: string): Promise<Email[]> {
    return Array.from(this.emails.values())
      .filter(email => email.userId === userId && !email.isRead)
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }

  async getEmail(id: string): Promise<Email | undefined> {
    return this.emails.get(id);
  }

  async createEmail(insertEmail: InsertEmail): Promise<Email> {
    const id = randomUUID();
    const email: Email = { 
      ...insertEmail, 
      id,
      receivedAt: new Date()
    };
    this.emails.set(id, email);
    return email;
  }

  async updateEmail(id: string, updates: Partial<Email>): Promise<Email | undefined> {
    const email = this.emails.get(id);
    if (!email) return undefined;
    
    const updatedEmail = { ...email, ...updates };
    this.emails.set(id, updatedEmail);
    return updatedEmail;
  }

  async markEmailAsRead(id: string): Promise<void> {
    const email = this.emails.get(id);
    if (email) {
      email.isRead = true;
      this.emails.set(id, email);
    }
  }

  // Calendar methods
  async getCalendarEvents(userId: string): Promise<CalendarEvent[]> {
    return Array.from(this.calendarEvents.values())
      .filter(event => event.userId === userId)
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async getEventsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    return Array.from(this.calendarEvents.values())
      .filter(event => 
        event.userId === userId &&
        event.startTime >= startDate &&
        event.startTime <= endDate
      )
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async getTodaysEvents(userId: string): Promise<CalendarEvent[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
    
    return this.getEventsByDateRange(userId, startOfDay, endOfDay);
  }

  async createCalendarEvent(insertEvent: InsertCalendarEvent): Promise<CalendarEvent> {
    const id = randomUUID();
    const event: CalendarEvent = { 
      ...insertEvent, 
      id,
      createdAt: new Date()
    };
    this.calendarEvents.set(id, event);
    return event;
  }

  async updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | undefined> {
    const event = this.calendarEvents.get(id);
    if (!event) return undefined;
    
    const updatedEvent = { ...event, ...updates };
    this.calendarEvents.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteCalendarEvent(id: string): Promise<void> {
    this.calendarEvents.delete(id);
  }

  // Template methods
  async getEmailTemplates(userId: string): Promise<EmailTemplate[]> {
    return Array.from(this.emailTemplates.values())
      .filter(template => template.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getEmailTemplatesByCategory(userId: string, category: string): Promise<EmailTemplate[]> {
    return Array.from(this.emailTemplates.values())
      .filter(template => template.userId === userId && template.category === category)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createEmailTemplate(insertTemplate: InsertEmailTemplate): Promise<EmailTemplate> {
    const id = randomUUID();
    const template: EmailTemplate = { 
      ...insertTemplate, 
      id,
      createdAt: new Date()
    };
    this.emailTemplates.set(id, template);
    return template;
  }

  // AI Actions methods
  async getRecentAiActions(userId: string, limit: number = 10): Promise<AiAction[]> {
    return Array.from(this.aiActions.values())
      .filter(action => action.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async createAiAction(insertAction: InsertAiAction): Promise<AiAction> {
    const id = randomUUID();
    const action: AiAction = { 
      ...insertAction, 
      id,
      createdAt: new Date()
    };
    this.aiActions.set(id, action);
    return action;
  }
}

export const storage = new MemStorage();
