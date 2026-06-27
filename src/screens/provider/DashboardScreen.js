import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Switch, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { providerService } from '../../services/providerService';
import { bookingService } from '../../services/bookingService';
import BookingCard from '../../components/BookingCard';
import { formatCurrency } from '../../utils/helpers';
import { getDbState } from '../../services/mockDb';
import { showAlert } from '../../utils/confirmDialog';

export const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme } = useTheme();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [activeJobs, setActiveJobs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchProviderData = async () => {
    try {
      const providerStats = await providerService.getProviderStats(user.id);
      setStats(providerStats);
      setIsOnline(providerStats.isOnline);

      const list = await bookingService.getProviderJobs(user.id, [Strings.statusAccepted, Strings.statusActive]);
      setActiveJobs(list);

      const dbState = getDbState();
      const unreads = dbState.notifications.filter(n => n.userId === user.id && !n.read).length;
      setUnreadCount(unreads);
    } catch (err) {
      console.error('Error fetching provider stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchProviderData();
    }, [user.id])
  );

  const handleOnlineToggle = async (value) => {
    setIsOnline(value);
    try {
      await providerService.updateProviderSettings(user.id, { isOnline: value });
    } catch (err) {
      showAlert('Status Toggle Failed', err.message);
      setIsOnline(!value);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await bookingService.updateStatus(bookingId, newStatus);
      fetchProviderData();
    } catch (err) {
      showAlert('Status Update Error', err.message);
    }
  };

  if (loading || !stats) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={Colors.secondary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.welcomeRow}>
          <View style={styles.userInfo}>
            <Text style={[styles.welcomeSub, { color: Colors.secondary }]}>Provider Portal</Text>
            <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.onlineStatus, { backgroundColor: theme.inputBg }]}>
              <Text style={[styles.statusLabel, { color: theme.textSecondary }]}>{isOnline ? 'Online' : 'Offline'}</Text>
              <Switch
                value={isOnline}
                onValueChange={handleOnlineToggle}
                trackColor={{ false: theme.border, true: Colors.secondaryLight }}
                thumbColor={isOnline ? Colors.secondary : Colors.gray400}
              />
            </View>
            <Pressable
              style={[styles.bellBtn, { backgroundColor: theme.inputBg }]}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color={theme.text} />
              {unreadCount > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Statistics Widgets */}
        <View style={styles.statsGrid}>
          <View style={[styles.statWidget, { backgroundColor: theme.card, borderLeftColor: Colors.secondary }]}>
            <Ionicons name="cash-outline" size={22} color={Colors.secondary} />
            <Text style={[styles.statVal, { color: theme.text }]}>{formatCurrency(stats.totalEarnings)}</Text>
            <Text style={[styles.statLabelText, { color: theme.textMuted }]}>Earnings</Text>
          </View>
          <View style={[styles.statWidget, { backgroundColor: theme.card, borderLeftColor: Colors.success }]}>
            <Ionicons name="checkmark-circle-outline" size={22} color={Colors.success} />
            <Text style={[styles.statVal, { color: theme.text }]}>{stats.completedJobs}</Text>
            <Text style={[styles.statLabelText, { color: theme.textMuted }]}>Completed</Text>
          </View>
          <View style={[styles.statWidget, { backgroundColor: theme.card, borderLeftColor: Colors.warning }]}>
            <Ionicons name="star" size={22} color={Colors.warning} />
            <Text style={[styles.statVal, { color: theme.text }]}>{stats.rating.toFixed(1)}</Text>
            <Text style={[styles.statLabelText, { color: theme.textMuted }]}>Rating</Text>
          </View>
        </View>

        {/* Quick Access */}
        <View style={styles.actionSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Access</Text>
          <View style={styles.actionRow}>
            <Pressable style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => navigation.navigate('JobsTab')}>
              <Ionicons name="briefcase" size={20} color={Colors.secondary} />
              <Text style={[styles.actionCardText, { color: theme.textSecondary }]}>Find Jobs</Text>
            </Pressable>
            <Pressable style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => navigation.navigate('EarningsTab')}>
              <Ionicons name="stats-chart" size={20} color={Colors.secondary} />
              <Text style={[styles.actionCardText, { color: theme.textSecondary }]}>My Wallet</Text>
            </Pressable>
            <Pressable style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => navigation.navigate('ProfileTab')}>
              <Ionicons name="options-outline" size={20} color={Colors.secondary} />
              <Text style={[styles.actionCardText, { color: theme.textSecondary }]}>My Skills</Text>
            </Pressable>
          </View>
        </View>

        {/* Active Jobs */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Active Jobs ({activeJobs.length})</Text>
        <View style={styles.activeJobsList}>
          {activeJobs.length > 0 ? (
            activeJobs.map((job) => (
              <BookingCard
                key={job.id}
                booking={job}
                role="provider"
                onPress={() => navigation.navigate('JobDetails', { bookingId: job.id })}
                onUpdateStatus={handleUpdateStatus}
                onChat={() => navigation.navigate('Chat', { bookingId: job.id, title: job.customerName })}
              />
            ))
          ) : (
            <View style={[styles.emptyJobs, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Ionicons name="construct-outline" size={40} color={Colors.gray400} />
              <Text style={[styles.emptyJobsText, { color: theme.textMuted }]}>No active or scheduled jobs right now.</Text>
              <Pressable style={styles.emptyJobsBtn} onPress={() => navigation.navigate('JobsTab')}>
                <Text style={styles.emptyJobsBtnText}>Browse Available Jobs</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  welcomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  welcomeSub: {
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.gray900,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray700,
  },
  bellBtn: {
    padding: 8,
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.accent,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadgeText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  statWidget: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statVal: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.gray900,
    marginVertical: 4,
  },
  statLabelText: {
    fontSize: 11,
    color: Colors.gray500,
    fontWeight: '500',
  },
  actionSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '850',
    color: Colors.gray800,
    marginBottom: 12,
    marginTop: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
  },
  actionCardText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gray700,
  },
  activeJobsList: {
    marginTop: 4,
  },
  emptyJobs: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  emptyJobsText: {
    fontSize: 13,
    color: Colors.gray500,
    textAlign: 'center',
    marginTop: 10,
  },
  emptyJobsBtn: {
    marginTop: 14,
    backgroundColor: Colors.secondaryBackground,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyJobsBtnText: {
    color: Colors.secondary,
    fontWeight: '700',
    fontSize: 13,
  },
});

export default DashboardScreen;
