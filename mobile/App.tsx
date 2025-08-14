import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { queryClient } from './src/hooks/useQuery';
import DashboardScreen from './src/screens/DashboardScreen';
import EmailsScreen from './src/screens/EmailsScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import AIToolsScreen from './src/screens/AIToolsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: keyof typeof Ionicons.glyphMap;

              if (route.name === 'Dashboard') {
                iconName = focused ? 'bar-chart' : 'bar-chart-outline';
              } else if (route.name === 'Emails') {
                iconName = focused ? 'mail' : 'mail-outline';
              } else if (route.name === 'Calendar') {
                iconName = focused ? 'calendar' : 'calendar-outline';
              } else if (route.name === 'AI Tools') {
                iconName = focused ? 'sparkles' : 'sparkles-outline';
              } else {
                iconName = 'help-outline';
              }

              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#3b82f6',
            tabBarInactiveTintColor: '#9ca3af',
            headerShown: false,
            tabBarStyle: {
              backgroundColor: 'white',
              borderTopWidth: 1,
              borderTopColor: '#e5e7eb',
              paddingTop: 8,
              paddingBottom: 8,
              height: 80,
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '500',
              marginTop: 4,
            },
          })}
        >
          <Tab.Screen 
            name="Dashboard" 
            component={DashboardScreen}
            options={{ tabBarLabel: 'Dashboard' }}
          />
          <Tab.Screen 
            name="Emails" 
            component={EmailsScreen}
            options={{ tabBarLabel: 'Emails' }}
          />
          <Tab.Screen 
            name="Calendar" 
            component={CalendarScreen}
            options={{ tabBarLabel: 'Calendar' }}
          />
          <Tab.Screen 
            name="AI Tools" 
            component={AIToolsScreen}
            options={{ tabBarLabel: 'AI Tools' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}
