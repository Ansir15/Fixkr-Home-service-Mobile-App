import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { bookingService } from '../../services/bookingService';
import BookingCard from '../../components/BookingCard';

export const AcceptedJobsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchJobs = async () => {
    try {
      const list = await bookingService.getProviderJobs(user.id, [Strings.statusAccepted, Strings.statusActive]);
      setJobs(list);
    } catch (err) {
      console.error('Failed fetching accepted jobs:', err);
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

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await bookingService.updateStatus(bookingId, newStatus);
      fetchJobs();
    } catch (err) {
      Alert.alert('Status Update Error', err.message);
    }
  };

  return (
    <View style={styles.container}>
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
              onUpdateStatus={handleUpdateStatus}
              onChat={() => navigation.navigate('Chat', { bookingId: item.id, title: item.customerName })}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchJobs(); }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="construct-outline" size={48} color={Colors.gray400} />
              <Text style={styles.emptyText}>No scheduled jobs right now.</Text>
              <Text style={styles.emptySubText}>Accepted jobs will appear here.</Text>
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

export default AcceptedJobsScreen;
