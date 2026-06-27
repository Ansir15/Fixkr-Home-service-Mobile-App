import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { formatDate, formatTime } from '../../utils/helpers';

export const NotificationsScreen = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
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

  const renderNotifItem = ({ item }) => {
    return (
      <Pressable
        style={[
          styles.notifCard,
          !item.read && styles.notifCardUnread,
        ]}
        onPress={() => handleNotificationClick(item)}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name={item.read ? 'mail-open-outline' : 'mail-unread'}
            size={20}
            color={item.read ? theme.textMuted : theme.primary}
          />
        </View>
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, !item.read && styles.titleUnread]}>{item.title}</Text>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.body}>{item.body}</Text>
          <Text style={styles.time}>{formatDate(item.timestamp)} at {formatTime(item.timestamp)}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      {notifications.length > 0 && (
        <View style={styles.headerBar}>
          <Pressable style={styles.markReadBtn} onPress={handleMarkAllRead}>
            <Ionicons name="checkmark-done" size={16} color={theme.primary} />
            <Text style={styles.markReadText}>Mark all read</Text>
          </Pressable>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotifItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchNotifications();
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={48} color={theme.textMuted} />
              <Text style={styles.emptyText}>{"You don't have any notifications."}</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    headerBar: {
      backgroundColor: theme.card,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      alignItems: 'flex-end',
    },
    markReadBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    markReadText: {
      fontSize: 12,
      color: theme.primary,
      fontWeight: '700',
    },
    listContainer: {
      paddingBottom: 20,
    },
    notifCard: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    notifCardUnread: {
      backgroundColor: theme.primaryBackground + '30',
    },
    iconContainer: {
      marginRight: 12,
      marginTop: 2,
    },
    content: {
      flex: 1,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    title: {
      fontSize: 14,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    titleUnread: {
      color: theme.text,
      fontWeight: '800',
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.primary,
    },
    body: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
      marginBottom: 6,
    },
    time: {
      fontSize: 11,
      color: theme.textMuted,
      fontWeight: '500',
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 120,
    },
    emptyText: {
      fontSize: 14,
      color: theme.textMuted,
      marginTop: 12,
    },
  });

export default NotificationsScreen;
