import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '../components/HumanIcon';

import { useTheme } from '../hooks/useTheme';

import DashboardScreen from '../screens/provider/DashboardScreen';
import AvailableJobsScreen from '../screens/provider/AvailableJobsScreen';
import JobDetailsScreen from '../screens/provider/JobDetailsScreen';
import AcceptedJobsScreen from '../screens/provider/AcceptedJobsScreen';
import EarningsScreen from '../screens/provider/EarningsScreen';
import ProfileScreen from '../screens/provider/ProfileScreen';
import NotificationsScreen from '../screens/provider/NotificationsScreen';
import ChatScreen from '../screens/customer/ChatScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const stackScreenOptions = (theme) => ({
  headerBackTitleVisible: false,
  headerTintColor: theme.secondary,
  headerStyle: { backgroundColor: theme.headerBg },
  headerTitleStyle: { color: theme.text, fontWeight: '700' },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: theme.background },
});

const DashboardStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="DashboardMain" component={DashboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} options={{ title: 'Job Details' }} />
      <Stack.Screen name="AcceptedJobs" component={AcceptedJobsScreen} options={{ title: 'Accepted Jobs' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.title || 'Chat' })} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    </Stack.Navigator>
  );
};

const JobsStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="AvailableJobsMain" component={AvailableJobsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} options={{ title: 'Job Details' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.title || 'Chat' })} />
    </Stack.Navigator>
  );
};

export const ProviderNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons = {
            DashboardTab: 'speedometer',
            JobsTab: 'briefcase',
            EarningsTab: 'cash',
            ProfileTab: 'person',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.secondary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 8),
          height: 58 + Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStack} options={{ tabBarLabel: 'Dashboard' }} />
      <Tab.Screen name="JobsTab" component={JobsStack} options={{ tabBarLabel: 'Jobs' }} />
      <Tab.Screen
        name="EarningsTab"
        component={EarningsScreen}
        options={{
          tabBarLabel: 'Earnings',
          headerShown: true,
          headerTitle: 'My Earnings',
          headerTintColor: theme.secondary,
          headerStyle: { backgroundColor: theme.headerBg },
          headerTitleStyle: { color: theme.text },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          headerShown: true,
          headerTitle: 'Provider Profile',
          headerTintColor: theme.secondary,
          headerStyle: { backgroundColor: theme.headerBg },
          headerTitleStyle: { color: theme.text },
        }}
      />
    </Tab.Navigator>
  );
};

export default ProviderNavigator;
