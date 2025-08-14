import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const emails = pgTable("emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  fromEmail: text("from_email").notNull(),
  fromName: text("from_name").notNull(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  priority: text("priority").notNull().default("medium"), // high, medium, low
  category: text("category").notNull().default("inbox"), // inbox, meetings, updates, action_items
  isRead: boolean("is_read").default(false).notNull(),
  hasAiDraft: boolean("has_ai_draft").default(false).notNull(),
  aiDraftContent: text("ai_draft_content"),
  hasMeeting: boolean("has_meeting").default(false).notNull(),
  meetingData: jsonb("meeting_data"),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
});

export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: text("location"),
  attendees: text("attendees").array(),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
  sourceEmailId: varchar("source_email_id").references(() => emails.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const emailTemplates = pgTable("email_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiActions = pgTable("ai_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  actionType: text("action_type").notNull(), // draft, categorize, schedule, prioritize
  description: text("description").notNull(),
  entityId: varchar("entity_id"), // email or event id
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertEmailSchema = createInsertSchema(emails).omit({
  id: true,
  receivedAt: true,
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
});

export const insertEmailTemplateSchema = createInsertSchema(emailTemplates).omit({
  id: true,
  createdAt: true,
});

export const insertAiActionSchema = createInsertSchema(aiActions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type Email = typeof emails.$inferSelect;
export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type AiAction = typeof aiActions.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertEmail = z.infer<typeof insertEmailSchema>;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type InsertEmailTemplate = z.infer<typeof insertEmailTemplateSchema>;
export type InsertAiAction = z.infer<typeof insertAiActionSchema>;
