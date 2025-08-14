import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Calendar, Paperclip, ChevronRight } from "lucide-react";

interface Email {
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

interface EmailCardProps {
  email: Email;
  onGenerateDraft?: (emailId: string) => void;
  onProcessEmail?: (emailId: string) => void;
}

const priorityColors = {
  high: "border-l-red-500",
  medium: "border-l-orange-500", 
  low: "border-l-green-500"
};

const priorityBadgeColors = {
  high: "bg-red-100 text-red-800",
  medium: "bg-orange-100 text-orange-800",
  low: "bg-green-100 text-green-800"
};

export default function EmailCard({ email, onGenerateDraft, onProcessEmail }: EmailCardProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h`;
    return `${Math.floor(diffMins / 1440)}d`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Card className={`border-l-4 ${priorityColors[email.priority]}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-3 flex-1">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-sm">
                {getInitials(email.fromName)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{email.fromName}</p>
              <p className="text-sm text-gray-600 truncate">{email.fromEmail}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className={priorityBadgeColors[email.priority]}>
              {email.priority.toUpperCase()}
            </Badge>
            <span className="text-xs text-gray-500">{formatTime(email.receivedAt)}</span>
          </div>
        </div>
        
        <h4 className="font-medium text-gray-900 mb-1">{email.subject}</h4>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {email.content.substring(0, 120)}...
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 flex-wrap">
            {email.hasAiDraft && (
              <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                <Sparkles className="w-3 h-3 mr-1" />
                AI Draft Ready
              </Badge>
            )}
            
            {email.hasMeeting && (
              <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                <Calendar className="w-3 h-3 mr-1" />
                Meeting Detected
              </Badge>
            )}
            
            {!email.hasAiDraft && onGenerateDraft && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-6 px-2 text-green-700 hover:bg-green-50"
                onClick={() => onGenerateDraft(email.id)}
              >
                <Sparkles className="w-3 h-3 mr-1" />
                Generate Draft
              </Button>
            )}
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
