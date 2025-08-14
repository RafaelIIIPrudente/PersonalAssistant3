import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { generateEmailDraft, categorizeEmail, extractMeetingInfo, generateQuickReply } from "./services/openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current user (simplified for demo)
  app.get("/api/user", async (req, res) => {
    try {
      // For demo purposes, return the first user
      const users = await Promise.all([
        storage.getUserByEmail("sarah@company.com")
      ]);
      const user = users[0];
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Get dashboard statistics
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const allEmails = await storage.getEmails(user.id);
      const unreadEmails = await storage.getUnreadEmails(user.id);
      const highPriorityEmails = await storage.getEmailsByPriority(user.id, "high");
      const todaysEvents = await storage.getTodaysEvents(user.id);

      const stats = {
        unread: unreadEmails.length,
        priority: highPriorityEmails.length,
        scheduled: todaysEvents.length,
        total: allEmails.length
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get dashboard stats" });
    }
  });

  // Get emails
  app.get("/api/emails", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { category, priority } = req.query;
      let emails;

      if (category && typeof category === 'string') {
        emails = await storage.getEmailsByCategory(user.id, category);
      } else if (priority && typeof priority === 'string') {
        emails = await storage.getEmailsByPriority(user.id, priority);
      } else {
        emails = await storage.getEmails(user.id);
      }

      res.json(emails);
    } catch (error) {
      res.status(500).json({ message: "Failed to get emails" });
    }
  });

  // Get single email
  app.get("/api/emails/:id", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ message: "Email not found" });
      }
      res.json(email);
    } catch (error) {
      res.status(500).json({ message: "Failed to get email" });
    }
  });

  // Mark email as read
  app.patch("/api/emails/:id/read", async (req, res) => {
    try {
      await storage.markEmailAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark email as read" });
    }
  });

  // Generate AI email draft
  app.post("/api/emails/:id/draft", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ message: "Email not found" });
      }

      const { tone = "professional", context } = req.body;

      const draftResult = await generateEmailDraft({
        subject: email.subject,
        content: email.content,
        tone: tone as "formal" | "casual" | "persuasive",
        context
      });

      // Update email with AI draft
      await storage.updateEmail(email.id, {
        hasAiDraft: true,
        aiDraftContent: draftResult.draftContent
      });

      // Log AI action
      const user = await storage.getUserByEmail("sarah@company.com");
      if (user) {
        await storage.createAiAction({
          userId: user.id,
          actionType: "draft",
          description: `Generated AI draft for email: ${email.subject}`,
          entityId: email.id
        });
      }

      res.json(draftResult);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate email draft: " + (error as Error).message });
    }
  });

  // Generate quick reply
  app.post("/api/emails/:id/quick-reply", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ message: "Email not found" });
      }

      const { type } = req.body;
      if (!["accept", "decline", "reschedule", "acknowledge"].includes(type)) {
        return res.status(400).json({ message: "Invalid reply type" });
      }

      const quickReply = await generateQuickReply(email.content, type);

      res.json({ reply: quickReply });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate quick reply" });
    }
  });

  // Process email with AI (categorize and extract meeting info)
  app.post("/api/emails/:id/process", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ message: "Email not found" });
      }

      // Categorize email
      const categorization = await categorizeEmail(email.subject, email.content, email.fromEmail);
      
      // Extract meeting information
      const meetingInfo = await extractMeetingInfo(email.subject, email.content);

      // Update email with AI analysis
      const updatedEmail = await storage.updateEmail(email.id, {
        category: categorization.category,
        priority: categorization.priority,
        hasMeeting: meetingInfo.hasMeeting,
        meetingData: meetingInfo.meetingData
      });

      // Log AI actions
      const user = await storage.getUserByEmail("sarah@company.com");
      if (user) {
        await storage.createAiAction({
          userId: user.id,
          actionType: "categorize",
          description: `Categorized email as ${categorization.category} with ${categorization.priority} priority`,
          entityId: email.id
        });

        if (meetingInfo.hasMeeting && meetingInfo.meetingData) {
          await storage.createAiAction({
            userId: user.id,
            actionType: "schedule",
            description: `Detected meeting information in email: ${meetingInfo.meetingData.title}`,
            entityId: email.id
          });
        }
      }

      res.json({
        email: updatedEmail,
        categorization,
        meetingInfo
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process email" });
    }
  });

  // Get calendar events
  app.get("/api/calendar/events", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { date } = req.query;
      let events;

      if (date && typeof date === 'string') {
        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
        const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59);
        events = await storage.getEventsByDateRange(user.id, startOfDay, endOfDay);
      } else {
        events = await storage.getCalendarEvents(user.id);
      }

      res.json(events);
    } catch (error) {
      res.status(500).json({ message: "Failed to get calendar events" });
    }
  });

  // Get today's events
  app.get("/api/calendar/today", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const todaysEvents = await storage.getTodaysEvents(user.id);
      res.json(todaysEvents);
    } catch (error) {
      res.status(500).json({ message: "Failed to get today's events" });
    }
  });

  // Create calendar event from email
  app.post("/api/calendar/from-email/:emailId", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.emailId);
      if (!email) {
        return res.status(404).json({ message: "Email not found" });
      }

      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!email.hasMeeting || !email.meetingData) {
        return res.status(400).json({ message: "No meeting information found in email" });
      }

      const meetingData = email.meetingData as any;
      const startTime = new Date(meetingData.suggestedTimes?.[0] || Date.now());
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour default

      const event = await storage.createCalendarEvent({
        userId: user.id,
        title: meetingData.title || email.subject,
        description: `Auto-generated from email: ${email.subject}`,
        startTime,
        endTime,
        location: meetingData.location,
        attendees: meetingData.attendees || [email.fromEmail],
        isAiGenerated: true,
        sourceEmailId: email.id
      });

      // Log AI action
      await storage.createAiAction({
        userId: user.id,
        actionType: "schedule",
        description: `Created calendar event from email: ${event.title}`,
        entityId: event.id
      });

      res.json(event);
    } catch (error) {
      res.status(500).json({ message: "Failed to create calendar event" });
    }
  });

  // Get AI actions
  app.get("/api/ai/actions", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { limit } = req.query;
      const actions = await storage.getRecentAiActions(
        user.id, 
        limit ? parseInt(limit as string) : undefined
      );

      res.json(actions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get AI actions" });
    }
  });

  // Get email templates
  app.get("/api/templates", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@company.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const templates = await storage.getEmailTemplates(user.id);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to get email templates" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
