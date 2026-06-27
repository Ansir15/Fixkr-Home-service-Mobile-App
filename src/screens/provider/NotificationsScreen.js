import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { formatDate, formatTime } from '../../utils/helpers';

export const NotificationsScreen = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getNotifications(user.id);
      setNotifications(data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchNotifications();
    }, [user.id])
  );

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead(user.id);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all notifications read:', err);
    }
  };

  const handleNotificationClick = async (item) => {
    if (item.read) return;
    try {
      await notificationService.markAsRead(item.id);
      fetchNotifications();
    } catch (err) {
      console.error('Failed marking notification read:', err);
    }
  };

  const renderNotifItem = ({ item }) => (
    <Pressable
      style={[
        { flexDirection: 'row', backgroundColor: theme.card, padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border },
        !item.read && { backgroundColor: Colors.secondaryBackground + '30' },
      ]}
      onPress={() => handleNotificationClick(item)}
    >
      <View style={{ marginRight: 12, marginTop: 2 }}>
        <Ionicons
          name={item.read ? 'mail-open-outline' : 'mail-unread'}
          size={20}
          color={item.read ? theme.textMuted : Colors.secondary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <Text style={{ fontSize: 14, color: item.read ? theme.textSecondary : theme.text, fontWeight: item.read ? '600' : '800', flex: 1 }}>
            {item.title}
          </Text>
          {!item.read && (
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.secondary, marginLeft: 8 }} />
          )}
        </View>
        <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 18, marginBottom: 6 }}>{item.body}</Text>
        <Text style={{ fontSize: 11, color: theme.textMuted }}>{formatDate(item.timestamp)} at {formatTime(item.timestamp)}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {notifications.length > 0 && (
        <View style={{ backgroundColor: theme.card, paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border, alignItems: 'flex-end' }}>
          <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} onPress={handleMarkAllRead}>
            <Ionicons name="checkmark-done" size={16} color={Colors.secondary} />
            <Text style={{ fontSize: 12, color: Colors.secondary, fontWeight: '700' }}>Mark all read</Text>
          </Pressable>
        </View>
      )}
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="small" color={Colors.secondary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotifItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchNotifications(); }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: 120 }}>
              <Ionicons name="notifications-off-outline" size={48} color={theme.textMuted} />
              <Text style={{ fontSize: 14, color: theme.textMuted, marginTop: 12 }}>No notifications yet.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

export default NotificationsScreen;
