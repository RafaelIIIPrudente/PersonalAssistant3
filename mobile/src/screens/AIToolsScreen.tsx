import React from 'react';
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
import { AiAction } from '../types';

const aiTools = [
  {
    icon: 'create-outline',
    title: 'Draft Assistant',
    description: 'AI-powered email drafting',
    color: '#3b82f6',
  },
  {
    icon: 'pricetags-outline',
    title: 'Auto Categorize',
    description: 'Smart email organization',
    color: '#8b5cf6',
  },
  {
    icon: 'calendar-outline',
    title: 'Meeting Extractor',
    description: 'Auto-schedule from emails',
    color: '#f59e0b',
  },
  {
    icon: 'star-outline',
    title: 'Priority Scorer',
    description: 'Intelligent email ranking',
    color: '#10b981',
  },
];

const actionTypeMap = {
  draft: { icon: 'create-outline', color: '#3b82f6', label: 'Draft' },
  schedule: { icon: 'calendar-outline', color: '#10b981', label: 'Schedule' },
  categorize: { icon: 'pricetags-outline', color: '#8b5cf6', label: 'Categorize' },
  prioritize: { icon: 'star-outline', color: '#f59e0b', label: 'Prioritize' }
};

export default function AIToolsScreen() {
  const { data: aiActions, isLoading: actionsLoading } = useQuery<AiAction[]>({
    queryKey: ['/api/ai/actions'],
  });

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  const renderToolItem = ({ item, index }: { item: any; index: number }) => (
    <TouchableOpacity style={styles.toolCard}>
      <View style={[styles.toolIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <Text style={styles.toolTitle}>{item.title}</Text>
      <Text style={styles.toolDescription}>{item.description}</Text>
      <TouchableOpacity 
        style={[styles.toolButton, { backgroundColor: item.color + '15' }]}
      >
        <Text style={[styles.toolButtonText, { color: item.color }]}>
          Use Tool
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderActionItem = ({ item: action }: { item: AiAction }) => {
    const actionType = actionTypeMap[action.actionType as keyof typeof actionTypeMap] || actionTypeMap.draft;
    
    return (
      <View style={styles.actionItem}>
        <View style={[styles.actionIcon, { backgroundColor: actionType.color + '20' }]}>
          <Ionicons
            name={actionType.icon as any}
            size={16}
            color={actionType.color}
          />
        </View>
        <View style={styles.actionContent}>
          <Text style={styles.actionDescription}>{action.description}</Text>
          <View style={styles.actionMeta}>
            <View style={[styles.actionBadge, { backgroundColor: actionType.color + '20' }]}>
              <Text style={[styles.actionBadgeText, { color: actionType.color }]}>
                {actionType.label}
              </Text>
            </View>
            <Text style={styles.actionTime}>{formatTime(action.createdAt)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Tools</Text>
      </View>

      {/* AI Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <View style={styles.statusIconContainer}>
            <Ionicons name="brain" size={20} color="white" />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>AI Assistant Status</Text>
            <Text style={styles.statusSubtitle}>Active and learning</Text>
          </View>
          <View style={styles.statusIndicator} />
        </View>
        
        <View style={styles.efficiencyContainer}>
          <View style={styles.efficiencyHeader}>
            <Text style={styles.efficiencyLabel}>Processing Efficiency</Text>
            <Text style={styles.efficiencyValue}>94%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '94%' }]} />
          </View>
        </View>
      </View>

      {/* AI Tools Grid */}
      <View style={styles.toolsSection}>
        <FlatList
          data={aiTools}
          renderItem={renderToolItem}
          keyExtractor={(item, index) => index.toString()}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.toolRow}
          contentContainerStyle={styles.toolsGrid}
        />
      </View>

      {/* Recent AI Actions */}
      <View style={styles.actionsCard}>
        <Text style={styles.actionsTitle}>Recent AI Actions</Text>
        {actionsLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading AI actions...</Text>
          </View>
        ) : aiActions && aiActions.length > 0 ? (
          <FlatList
            data={aiActions}
            renderItem={renderActionItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.actionsContainer}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No recent AI actions</Text>
            <Text style={styles.emptySubtext}>AI actions will appear here as they're performed</Text>
          </View>
        )}
      </View>

      {/* AI Settings Button */}
      <TouchableOpacity style={styles.settingsButton}>
        <Ionicons name="settings-outline" size={20} color="#374151" />
        <Text style={styles.settingsButtonText}>AI Settings & Preferences</Text>
      </TouchableOpacity>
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
  statusCard: {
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
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#10b981',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    backgroundColor: '#10b981',
    borderRadius: 6,
  },
  efficiencyContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
  },
  efficiencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  efficiencyLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  efficiencyValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 4,
  },
  toolsSection: {
    paddingHorizontal: 16,
  },
  toolsGrid: {
    gap: 12,
  },
  toolRow: {
    justifyContent: 'space-between',
    gap: 12,
  },
  toolCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  toolIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  toolDescription: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  toolButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toolButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actionsCard: {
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
  actionsTitle: {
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
  emptyContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 4,
  },
  emptySubtext: {
    color: '#9ca3af',
    fontSize: 12,
    textAlign: 'center',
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
    marginBottom: 8,
  },
  actionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  actionBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  settingsButton: {
    backgroundColor: '#f3f4f6',
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
  },
});