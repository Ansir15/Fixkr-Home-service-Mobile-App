import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import BookingCard from '../../components/BookingCard';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

export const BookingScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [bookings, setBookings] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All'); // 'All' | 'Pending' | 'Active' | 'Completed'
  const [refreshing, setRefreshing] = useState(false);

  const filterTabs = ['All', 'Pending', 'Active', 'Completed'];

  const fetchBookings = async () => {
    try {
      setRefreshing(true);
      const list = await bookingService.getCustomerBookings(user.id);
      
      // Filter based on selected tab
      if (activeFilter === 'All') {
        setBookings(list);
      } else if (activeFilter === 'Pending') {
        setBookings(list.filter(b => b.status === Strings.statusPending));
      } else if (activeFilter === 'Active') {
        setBookings(list.filter(b => b.status === Strings.statusAccepted || b.status === Strings.statusActive));
      } else if (activeFilter === 'Completed') {
        setBookings(list.filter(b => b.status === Strings.statusCompleted || b.status === Strings.statusCancelled));
      }
    } catch (err) {
      console.error('Failed fetching customer bookings:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Sync on screen focus and when filter changes
  useFocusEffect(
    React.useCallback(() => {
      fetchBookings();
    }, [activeFilter])
  );

  const handleCancelBooking = (bookingId) => {
    Alert.alert(
      'Cancel Booking?',
      'Are you sure you want to cancel this booking request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await bookingService.updateStatus(bookingId, Strings.statusCancelled);
              fetchBookings(); // refresh list
            } catch (err) {
              Alert.alert('Error cancelling booking', err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.filterTab, isActive && styles.filterTabActive]}
              onPress={() => setActiveFilter(tab)}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={bookings}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            role="customer"
            onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}
            onCancel={handleCancelBooking}
            onChat={() => navigation.navigate('Chat', { bookingId: item.id, title: item.providerName })}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshing={refreshing}
        onRefresh={fetchBookings}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={48} color={Colors.gray400} />
            <Text style={styles.emptyText}>No bookings found in this section.</Text>
          </View>
        }
      />
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    backgroundColor: theme.card,
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.text,
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: theme.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    justifyContent: 'space-around',
  },
  filterTab: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  filterTabActive: {
    backgroundColor: Colors.primaryBackground,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  filterTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 14,
    color: theme.textMuted,
    marginTop: 12,
  },
});

export default BookingScreen;
