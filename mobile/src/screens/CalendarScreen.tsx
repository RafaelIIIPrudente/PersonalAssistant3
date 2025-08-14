import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { CalendarEvent } from '../types';

export default function CalendarScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { data: todaysEvents, isLoading: eventsLoading } = useQuery<CalendarEvent[]>({
    queryKey: ['/api/calendar/today'],
  });

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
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
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const renderCalendarDay = (day: any, index: number) => (
    <TouchableOpacity key={index} style={styles.calendarDay}>
      <View style={[
        styles.dayContent,
        day.isToday && styles.todayContent,
        !day.isCurrentMonth && styles.inactiveDay
      ]}>
        <Text style={[
          styles.dayText,
          day.isToday && styles.todayText,
          !day.isCurrentMonth && styles.inactiveDayText
        ]}>
          {day.date}
        </Text>
        {day.hasEvent && !day.isToday && (
          <View style={styles.eventDot} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEventItem = ({ item: event }: { item: CalendarEvent }) => (
    <View style={styles.eventCard}>
      <View style={styles.eventHeader}>
        <View style={styles.eventTime}>
          <View style={styles.eventDot} />
          <Text style={styles.eventTimeText}>
            {formatTime(event.startTime)} - {formatTime(event.endTime)}
          </Text>
        </View>
        <View style={[
          styles.eventBadge,
          event.isAiGenerated ? styles.aiBadge : styles.manualBadge
        ]}>
          <Text style={[
            styles.eventBadgeText,
            event.isAiGenerated ? styles.aiBadgeText : styles.manualBadgeText
          ]}>
            {event.isAiGenerated ? 'AI Generated' : 'Meeting'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.eventTitle}>{event.title}</Text>
      
      {event.location && (
        <View style={styles.eventDetail}>
          <Ionicons name="location-outline" size={16} color="#6b7280" />
          <Text style={styles.eventDetailText}>{event.location}</Text>
        </View>
      )}
      
      {event.description && (
        <Text style={styles.eventDescription}>{event.description}</Text>
      )}
      
      {event.isAiGenerated && (
        <View style={styles.aiIndicator}>
          <Ionicons name="sparkles" size={12} color="#10b981" />
          <Text style={styles.aiIndicatorText}>Auto-scheduled from email</Text>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar</Text>
      </View>

      {/* Calendar Widget */}
      <View style={styles.calendarWidget}>
        {/* Month Navigation */}
        <View style={styles.monthNavigation}>
          <Text style={styles.monthTitle}>
            {formatMonthYear(currentMonth)}
          </Text>
          <View style={styles.navigationButtons}>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => navigateMonth('prev')}
            >
              <Ionicons name="chevron-back" size={20} color="#374151" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => navigateMonth('next')}
            >
              <Ionicons name="chevron-forward" size={20} color="#374151" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Week Days Headers */}
        <View style={styles.weekHeader}>
          {weekDays.map(day => (
            <View key={day} style={styles.weekDay}>
              <Text style={styles.weekDayText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.calendarGrid}>
          {calendarDays.map(renderCalendarDay)}
        </View>
      </View>

      {/* Today's Schedule */}
      <View style={styles.todaySection}>
        <Text style={styles.todayTitle}>Today's Schedule</Text>
        
        {eventsLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : todaysEvents && todaysEvents.length > 0 ? (
          <FlatList
            data={todaysEvents}
            renderItem={renderEventItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.eventsContainer}
          />
        ) : (
          <View style={styles.emptyEventsCard}>
            <Text style={styles.emptyText}>No events scheduled for today</Text>
            <Text style={styles.emptySubtext}>Your schedule is clear</Text>
          </View>
        )}
      </View>

      {/* AI Scheduling Suggestions */}
      <LinearGradient
        colors={['#10b981', '#059669']}
        style={styles.suggestionCard}
      >
        <View style={styles.suggestionHeader}>
          <Ionicons name="bulb" size={32} color="white" />
          <Text style={styles.suggestionTitle}>Smart Scheduling</Text>
        </View>
        <Text style={styles.suggestionText}>
          I found 3 pending meeting requests in your emails. Would you like me to suggest optimal time slots?
        </Text>
        <TouchableOpacity style={styles.suggestionButton}>
          <Text style={styles.suggestionButtonText}>Review Suggestions</Text>
        </TouchableOpacity>
      </LinearGradient>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  calendarWidget: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    padding: 8,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayContent: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  todayContent: {
    backgroundColor: '#3b82f6',
    borderRadius: 16,
  },
  inactiveDay: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    color: '#111827',
  },
  todayText: {
    color: 'white',
    fontWeight: '600',
  },
  inactiveDayText: {
    color: '#9ca3af',
  },
  eventDot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    backgroundColor: '#10b981',
    borderRadius: 2,
  },
  todaySection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  todayTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  loadingContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  loadingText: {
    color: '#6b7280',
    fontSize: 16,
  },
  eventsContainer: {
    gap: 12,
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventTimeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
    marginLeft: 8,
  },
  eventBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiBadge: {
    backgroundColor: '#dbeafe',
  },
  manualBadge: {
    backgroundColor: '#f3f4f6',
  },
  eventBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  aiBadgeText: {
    color: '#3b82f6',
  },
  manualBadgeText: {
    color: '#6b7280',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  eventDetailText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  eventDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  aiIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiIndicatorText: {
    fontSize: 12,
    color: '#10b981',
    marginLeft: 4,
  },
  emptyEventsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    color: '#9ca3af',
    fontSize: 14,
  },
  suggestionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginLeft: 12,
  },
  suggestionText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: 12,
  },
  suggestionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  suggestionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});