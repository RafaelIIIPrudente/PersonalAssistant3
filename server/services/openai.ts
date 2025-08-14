import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface EmailDraftRequest {
  subject: string;
  content: string;
  tone: "formal" | "casual" | "persuasive";
  context?: string;
}

export interface EmailDraftResponse {
  draftContent: string;
  confidence: number;
}

export interface EmailCategorization {
  category: "meetings" | "updates" | "action_items" | "inbox";
  priority: "high" | "medium" | "low";
  confidence: number;
  reasoning: string;
}

export interface MeetingExtraction {
  hasMeeting: boolean;
  meetingData?: {
    title: string;
    suggestedTimes: string[];
    attendees: string[];
    location?: string;
    agenda?: string;
  };
  confidence: number;
}

export async function generateEmailDraft(request: EmailDraftRequest): Promise<EmailDraftResponse> {
  try {
    const prompt = `
    You are an executive assistant AI helping to draft professional email responses. 
    
    Original email subject: "${request.subject}"
    Original email content: "${request.content}"
    Requested tone: ${request.tone}
    ${request.context ? `Additional context: ${request.context}` : ''}
    
    Please draft a professional email response that:
    1. Addresses the main points from the original email
    2. Uses the requested tone (${request.tone})
    3. Is concise but complete
    4. Maintains executive-level professionalism
    5. Includes appropriate next steps or calls to action
    
    Respond with JSON in this format: 
    {
      "draftContent": "the email draft content",
      "confidence": number between 0 and 1
    }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert executive assistant AI that drafts professional emails. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      draftContent: result.draftContent || "I apologize, but I couldn't generate a draft for this email.",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
  } catch (error) {
    console.error("Failed to generate email draft:", error);
    throw new Error("Failed to generate email draft: " + (error as Error).message);
  }
}

export async function categorizeEmail(subject: string, content: string, fromEmail: string): Promise<EmailCategorization> {
  try {
    const prompt = `
    You are an AI assistant that categorizes emails for executives. Analyze this email and categorize it:
    
    From: ${fromEmail}
    Subject: "${subject}"
    Content: "${content}"
    
    Please categorize this email into one of these categories:
    - "meetings": Contains meeting requests, scheduling, or calendar-related content
    - "updates": Status updates, reports, or informational content
    - "action_items": Requires specific action, decisions, or responses
    - "inbox": General correspondence that doesn't fit other categories
    
    Also assign a priority level:
    - "high": Urgent, from key stakeholders, requires immediate attention
    - "medium": Important but not urgent, can be handled within a day
    - "low": Informational, low priority, can be handled when convenient
    
    Respond with JSON in this format:
    {
      "category": "one of the categories above",
      "priority": "high/medium/low",
      "confidence": number between 0 and 1,
      "reasoning": "brief explanation of categorization"
    }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert email categorization AI. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      category: result.category || "inbox",
      priority: result.priority || "medium",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      reasoning: result.reasoning || "Unable to determine categorization reasoning"
    };
  } catch (error) {
    console.error("Failed to categorize email:", error);
    return {
      category: "inbox",
      priority: "medium",
      confidence: 0,
      reasoning: "Failed to analyze email content"
    };
  }
}

export async function extractMeetingInfo(subject: string, content: string): Promise<MeetingExtraction> {
  try {
    const prompt = `
    You are an AI assistant that extracts meeting information from emails. Analyze this email for meeting-related content:
    
    Subject: "${subject}"
    Content: "${content}"
    
    Determine if this email contains:
    1. A meeting request or invitation
    2. Meeting scheduling discussion
    3. References to specific times, dates, or locations
    4. Attendee information
    
    If meeting information is found, extract:
    - Meeting title/purpose
    - Suggested date/time options (in ISO format)
    - Attendee email addresses
    - Location (if mentioned)
    - Agenda items (if mentioned)
    
    Respond with JSON in this format:
    {
      "hasMeeting": boolean,
      "meetingData": {
        "title": "meeting title/purpose",
        "suggestedTimes": ["ISO datetime strings"],
        "attendees": ["email addresses"],
        "location": "location if specified",
        "agenda": "agenda if specified"
      },
      "confidence": number between 0 and 1
    }
    
    If no meeting information is found, set hasMeeting to false and omit meetingData.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert meeting extraction AI. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      hasMeeting: result.hasMeeting || false,
      meetingData: result.hasMeeting ? result.meetingData : undefined,
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
  } catch (error) {
    console.error("Failed to extract meeting info:", error);
    return {
      hasMeeting: false,
      confidence: 0
    };
  }
}

export async function generateQuickReply(emailContent: string, replyType: "accept" | "decline" | "reschedule" | "acknowledge"): Promise<string> {
  try {
    const prompts = {
      accept: "Generate a brief, professional acceptance response",
      decline: "Generate a brief, polite decline response",
      reschedule: "Generate a brief, professional rescheduling request",
      acknowledge: "Generate a brief acknowledgment response"
    };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an executive assistant AI that generates brief, professional email responses. Keep responses concise and executive-appropriate."
        },
        {
          role: "user",
          content: `${prompts[replyType]} for this email: "${emailContent}"`
        }
      ],
      temperature: 0.5,
      max_tokens: 150
    });

    return response.choices[0].message.content || "Thank you for your email. I'll get back to you soon.";
  } catch (error) {
    console.error("Failed to generate quick reply:", error);
    return "Thank you for your email. I'll get back to you soon.";
  }
}
