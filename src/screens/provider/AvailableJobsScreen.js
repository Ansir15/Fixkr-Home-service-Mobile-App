import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { bookingService } from '../../services/bookingService';
import BookingCard from '../../components/BookingCard';

export const AvailableJobsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchJobs = async () => {
    try {
      const list = await bookingService.getProviderJobs(user.id, [Strings.statusPending]);
      setJobs(list);
    } catch (err) {
      console.error('Failed fetching available jobs:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchJobs();
    }, [user.id])
  );

  const handleAcceptJob = async (bookingId) => {
    try {
      await bookingService.updateStatus(bookingId, Strings.statusAccepted);
      fetchJobs();
    } catch (err) {
      console.error('Error accepting job:', err);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Jobs</Text>
        <Text style={styles.headerSub}>Client requests waiting for your confirmation</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={Colors.secondary} />
        </View>
      ) : (
        <FlatList
          data={jobs}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              role="provider"
              onPress={() => navigation.navigate('JobDetails', { bookingId: item.id })}
              onAccept={() => handleAcceptJob(item.id)}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchJobs();
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={48} color={Colors.gray400} />
              <Text style={styles.emptyText}>You are all caught up!</Text>
              <Text style={styles.emptySubText}>New customer requests will appear here.</Text>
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
    headerSub: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 4,
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContainer: {
      padding: 16,
      paddingBottom: 30,
    },
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 100,
      paddingHorizontal: 40,
    },
    emptyText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
      marginTop: 14,
    },
    emptySubText: {
      fontSize: 12,
      color: theme.textMuted,
      textAlign: 'center',
      marginTop: 6,
      lineHeight: 18,
    },
  });

export default AvailableJobsScreen;
