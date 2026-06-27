import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '../components/HumanIcon';

import { useTheme } from '../hooks/useTheme';

import HomeScreen from '../screens/customer/HomeScreen';
import CategoriesScreen from '../screens/customer/CategoriesScreen';
import ServiceDetailsScreen from '../screens/customer/ServiceDetailsScreen';
import ProviderDetailsScreen from '../screens/customer/ProviderDetailsScreen';
import BookServiceScreen from '../screens/customer/BookServiceScreen';
import QuickBookScreen from '../screens/customer/QuickBookScreen';
import MapPickerScreen from '../screens/customer/MapPickerScreen';
import BookingScreen from '../screens/customer/BookingScreen';
import BookingDetailsScreen from '../screens/customer/BookingDetailsScreen';
import ChatScreen from '../screens/customer/ChatScreen';
import NotificationsScreen from '../screens/customer/NotificationsScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import SettingsScreen from '../screens/customer/SettingsScreen';
import PrivacyPolicyScreen from '../screens/customer/PrivacyPolicyScreen';
import TermsScreen from '../screens/customer/TermsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const stackScreenOptions = (theme) => ({
  headerBackTitleVisible: false,
  headerTintColor: theme.primary,
  headerStyle: { backgroundColor: theme.headerBg },
  headerTitleStyle: { color: theme.text, fontWeight: '700' },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: theme.background },
});

const HomeStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Services' }} />
      <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} options={{ title: 'Service Details' }} />
      <Stack.Screen name="ProviderDetails" component={ProviderDetailsScreen} options={{ title: 'Provider' }} />
      <Stack.Screen name="QuickBook" component={QuickBookScreen} options={{ title: 'Quick Book' }} />
      <Stack.Screen name="BookService" component={BookServiceScreen} options={{ title: 'Book Service' }} />
      <Stack.Screen name="MapPicker" component={MapPickerScreen} options={{ title: 'Choose Location' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.title || 'Chat' })} />
    </Stack.Navigator>
  );
};

const BookingsStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="BookingsMain" component={BookingScreen} options={{ headerShown: false }} />
      <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} options={{ title: 'Booking Status' }} />
      <Stack.Screen name="QuickBook" component={QuickBookScreen} options={{ title: 'Quick Book' }} />
      <Stack.Screen name="MapPicker" component={MapPickerScreen} options={{ title: 'Choose Location' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.title || 'Chat' })} />
    </Stack.Navigator>
  );
};

const ProfileStack = () => {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="ProfileMain" component={ProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ title: 'Privacy Policy' }} />
      <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Terms of Service' }} />
    </Stack.Navigator>
  );
};

export const CustomerNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons = {
            HomeTab: 'home',
            BookingsTab: 'calendar',
            NotificationsTab: 'notifications',
            ProfileTab: 'person',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.primary,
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
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="BookingsTab" component={BookingsStack} options={{ tabBarLabel: 'Bookings' }} />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsScreen}
        options={{
          tabBarLabel: 'Alerts',
          headerShown: true,
          headerTitle: 'Notifications',
          headerTintColor: theme.primary,
          headerStyle: { backgroundColor: theme.headerBg },
          headerTitleStyle: { color: theme.text },
        }}
      />
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
};

export default CustomerNavigator;
