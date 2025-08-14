import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Lightbulb, Calendar as CalendarIcon, Clock, MapPin, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CalendarEvent from "@/components/calendar-event";

interface CalendarEventType {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees?: string[];
  isAiGenerated: boolean;
}

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: todaysEvents, isLoading: eventsLoading } = useQuery<CalendarEventType[]>({
    queryKey: ["/api/calendar/today"],
  });

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(currentMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(currentMonth.getMonth() + 1);
    }
    setCurrentMonth(newMonth);
  };

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const isCurrentMonth = currentDate.getMonth() === month;
      const isToday = currentDate.toDateString() === today.toDateString();
      const hasEvent = Math.random() > 0.85; // Mock event indicators
      
      days.push({
        date: currentDate.getDate(),
        isCurrentMonth,
        isToday,
        hasEvent,
        fullDate: currentDate
      });
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4 sticky top-0 z-20">
        <h1 className="text-xl font-semibold text-gray-900">Calendar</h1>
      </header>

      <main className="p-4 bg-gray-50 space-y-4">
        {/* Calendar Widget */}
        <Card>
          <CardContent className="p-4">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                {formatMonthYear(currentMonth)}
              </h2>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => navigateMonth('prev')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => navigateMonth('next')}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {/* Day Headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-xs font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
              
              {/* Calendar Days */}
              {calendarDays.map((day, index) => (
                <div 
                  key={index}
                  className={`
                    relative py-2 text-sm cursor-pointer hover:bg-gray-50 rounded
                    ${day.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}
                    ${day.isToday ? 'bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto font-medium' : ''}
                  `}
                >
                  {day.date}
                  {day.hasEvent && !day.isToday && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-green-500 rounded-full"></div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Today's Schedule</h3>
          
          <div className="space-y-3">
            {eventsLoading ? (
              <div className="text-center py-8">
                <div className="text-gray-600">Loading events...</div>
              </div>
            ) : todaysEvents && todaysEvents.length > 0 ? (
              todaysEvents.map((event) => (
                <Card key={event.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        <span className="text-sm font-medium text-blue-600">
                          {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </span>
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        Meeting
                      </Badge>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-1">{event.title}</h4>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      {event.location && (
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          {event.location}
                        </div>
                      )}
                      {event.description && (
                        <p>{event.description}</p>
                      )}
                    </div>
                    
                    {event.isAiGenerated && (
                      <div className="flex items-center text-xs text-green-600 mt-2">
                        <Sparkles className="w-3 h-3 mr-1" />
                        <span>Auto-scheduled from email</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-gray-600">No events scheduled for today</div>
                  <p className="text-sm text-gray-500 mt-1">Your schedule is clear</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* AI Scheduling Suggestions */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Lightbulb className="w-8 h-8" />
              <h3 className="text-lg font-semibold">Smart Scheduling</h3>
            </div>
            <p className="text-sm opacity-90 mb-3">
              I found 3 pending meeting requests in your emails. Would you like me to suggest optimal time slots?
            </p>
            <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-white/20">
              Review Suggestions
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
