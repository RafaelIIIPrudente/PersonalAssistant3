import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Clock, Users, Sparkles } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees?: string[];
  isAiGenerated: boolean;
}

interface CalendarEventProps {
  event: CalendarEvent;
  compact?: boolean;
}

export default function CalendarEvent({ event, compact = false }: CalendarEventProps) {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  const getEventColor = () => {
    if (event.isAiGenerated) return "bg-blue-600";
    return "bg-green-500";
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
        <div className={`w-3 h-3 rounded-full ${getEventColor()}`}></div>
        <div className="flex-1">
          <p className="font-medium text-gray-900 text-sm">{event.title}</p>
          <p className="text-xs text-gray-600">
            {formatTime(event.startTime)} - {formatTime(event.endTime)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${getEventColor()}`}></div>
            <span className={`text-sm font-medium ${
              event.isAiGenerated ? 'text-blue-600' : 'text-green-600'
            }`}>
              {formatTime(event.startTime)} - {formatTime(event.endTime)}
            </span>
          </div>
          <Badge variant="outline" className={
            event.isAiGenerated 
              ? "bg-blue-50 text-blue-700 border-blue-200" 
              : "bg-gray-50 text-gray-700 border-gray-200"
          }>
            {event.isAiGenerated ? "AI Generated" : "Manual"}
          </Badge>
        </div>
        
        <h4 className="font-semibold text-gray-900 mb-2">{event.title}</h4>
        
        <div className="space-y-1 text-sm text-gray-600">
          {event.location && (
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              {event.location}
            </div>
          )}
          
          {event.attendees && event.attendees.length > 0 && (
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-2" />
              {event.attendees.length} attendee{event.attendees.length !== 1 ? 's' : ''}
            </div>
          )}
          
          {event.description && (
            <p className="mt-2">{event.description}</p>
          )}
        </div>
        
        {event.isAiGenerated && (
          <div className="flex items-center text-xs text-blue-600 mt-3">
            <Sparkles className="w-3 h-3 mr-1" />
            <span>Auto-scheduled from email</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
