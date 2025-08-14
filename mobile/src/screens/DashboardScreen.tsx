import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { DashboardStats, AiAction } from '../types';

export default function DashboardScreen() {
  const { data: user } = useQuery({
    queryKey: ['/api/user'],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: aiActions, isLoading: actionsLoading } = useQuery<AiAction[]>({
    queryKey: ['/api/ai/actions'],
  });

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'draft': return 'checkmark-circle';
      case 'schedule': return 'calendar';
      case 'categorize': return 'funnel';
      default: return 'checkmark-circle';
    }
  };

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'draft': return '#10b981';
      case 'schedule': return '#3b82f6';
      case 'categorize': return '#f59e0b';
      default: return '#10b981';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <Ionicons name="robot" size={32} color="white" />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.appTitle}>AI Assistant</Text>
            <Text style={styles.userName}>{user?.name || 'Loading...'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statContent}>
              <View style={styles.statInfo}>
                <Text style={styles.statNumber}>
                  {statsLoading ? '...' : stats?.unread || 0}
                </Text>
                <Text style={styles.statLabel}>Unread Emails</Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor: '#dbeafe' }]}>
                <Ionicons name="mail" size={20} color="#3b82f6" />
              </View>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statContent}>
              <View style={styles.statInfo}>
                <Text style={[styles.statNumber, { color: '#dc2626' }]}>
                  {statsLoading ? '...' : stats?.priority || 0}
                </Text>
                <Text style={styles.statLabel}>High Priority</Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor: '#fecaca' }]}>
                <Ionicons name="warning" size={20} color="#dc2626" />
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* AI Insights Card */}
      <LinearGradient
        colors={['#3b82f6', '#1d4ed8']}
        style={styles.aiInsightsCard}
      >
        <View style={styles.aiInsightsHeader}>
          <Ionicons name="sparkles" size={32} color="white" />
          <Text style={styles.aiInsightsTitle}>AI Insights</Text>
        </View>
        <Text style={styles.aiInsightsText}>
          You have {stats?.scheduled || 0} meetings scheduled for today. AI has processed{' '}
          {stats?.total || 0} emails and identified {stats?.priority || 0} high-priority items.
        </Text>
        <TouchableOpacity style={styles.aiInsightsButton}>
          <Text style={styles.aiInsightsButtonText}>View Details</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Recent Activity */}
      <View style={styles.recentActivityCard}>
        <Text style={styles.recentActivityTitle}>Recent Activity</Text>
        {actionsLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading activities...</Text>
          </View>
        ) : aiActions && aiActions.length > 0 ? (
          <View style={styles.actionsContainer}>
            {aiActions.slice(0, 3).map((action) => (
              <View key={action.id} style={styles.actionItem}>
                <View style={[
                  styles.actionIcon,
                  { backgroundColor: getActionColor(action.actionType) + '20' }
                ]}>
                  <Ionicons
                    name={getActionIcon(action.actionType) as any}
                    size={16}
                    color={getActionColor(action.actionType)}
                  />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionDescription}>{action.description}</Text>
                  <Text style={styles.actionTime}>{formatTime(action.createdAt)}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>No recent AI activity</Text>
          </View>
        )}
      </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#3b82f6',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  userName: {
    fontSize: 14,
    color: '#6b7280',
  },
  settingsButton: {
    padding: 8,
  },
  statsContainer: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiInsightsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  aiInsightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiInsightsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginLeft: 12,
  },
  aiInsightsText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: 12,
  },
  aiInsightsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  aiInsightsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  recentActivityCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  recentActivityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: 14,
  },
  actionsContainer: {
    gap: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  actionContent: {
    flex: 1,
  },
  actionDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  actionTime: {
    fontSize: 12,
    color: '#6b7280',
  },
});