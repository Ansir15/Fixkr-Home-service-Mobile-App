import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, Pressable, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { providerService } from '../../services/providerService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const EarningsScreen = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEarnings = async () => {
    try {
      const data = await providerService.getProviderStats(user.id);
      setStats(data);
    } catch (err) {
      console.error('Failed fetching earnings data:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchEarnings();
    }, [user.id])
  );

  const handleCashout = () => {
    if (!stats || stats.totalEarnings <= 0) {
      Alert.alert('Cash Out Unavailable', 'You have no balance to cash out at this time.');
      return;
    }
    Alert.alert(
      'Cash Out request',
      `Would you like to withdraw ${formatCurrency(stats.totalEarnings)} to your linked bank account?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Withdraw', 
          onPress: () => {
            Alert.alert('Success', 'Your withdrawal request has been submitted. Funds should arrive in 1-2 business days.');
          } 
        }
      ]
    );
  };

  if (loading || !stats) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="small" color={Colors.secondary} />
      </View>
    );
  }

  // Find max value in breakdown to scale graph columns
  const maxDayAmount = Math.max(...stats.earningsBreakdown.map(e => e.amount), 50);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Wallet Card */}
      <View style={styles.walletCard}>
        <Text style={styles.walletHeader}>Available Balance</Text>
        <Text style={styles.walletBalance}>{formatCurrency(stats.totalEarnings)}</Text>
        <Text style={styles.walletSub}>Next auto-transfer scheduled for Monday</Text>
        
        <Pressable style={styles.cashoutBtn} onPress={handleCashout}>
          <Text style={styles.cashoutBtnText}>Cash Out Now</Text>
        </Pressable>
      </View>

      {/* Analytics Graph */}
      <View style={[styles.graphCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.graphTitle, { color: theme.text }]}>Weekly Activity</Text>
        <Text style={[styles.graphSub, { color: theme.textMuted }]}>Earnings in USD over the past 7 days</Text>
        
        <View style={styles.graphContainer}>
          {stats.earningsBreakdown.map((item, index) => {
            // Compute percentage height
            const pct = (item.amount / maxDayAmount) * 100;
            return (
              <View key={index} style={styles.columnWrapper}>
                <View style={styles.columnTrack}>
                  <View 
                    style={[
                      styles.columnBar, 
                      { height: `${Math.max(pct, item.amount > 0 ? 10 : 3)}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.columnLabel}>{item.day}</Text>
                <Text style={styles.columnAmount}>${item.amount}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Transactions List */}
      <View style={[styles.transactionSection, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Payments</Text>
        
        {stats.recentBookings.filter(b => b.status === 'Completed').length > 0 ? (
          stats.recentBookings.filter(b => b.status === 'Completed').map((job) => (
            <View key={job.id} style={[styles.txItem, { borderBottomColor: theme.border }]}>
              <View style={styles.txIconContainer}>
                <Ionicons name="arrow-down-outline" size={16} color={Colors.success} />
              </View>
              <View style={styles.txInfo}>
                <Text style={[styles.txTitle, { color: theme.text }]}>{job.serviceName}</Text>
                <Text style={[styles.txSub, { color: theme.textMuted }]}>Customer: {job.customerName}</Text>
                <Text style={[styles.txTime, { color: theme.textMuted }]}>{formatDate(job.timestamp)}</Text>
              </View>
              <Text style={styles.txAmount}>+{formatCurrency(job.price)}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyTx}>
            <Ionicons name="card-outline" size={36} color={Colors.gray400} />
            <Text style={styles.emptyTxText}>No transactions recorded yet.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  walletCard: {
    backgroundColor: Colors.secondary,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  walletHeader: {
    color: Colors.white + '90',
    fontSize: 13,
    fontWeight: '600',
  },
  walletBalance: {
    color: Colors.white,
    fontSize: 34,
    fontWeight: '900',
    marginVertical: 8,
  },
  walletSub: {
    color: Colors.white + '70',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
  },
  cashoutBtn: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cashoutBtnText: {
    color: Colors.secondary,
    fontWeight: '700',
    fontSize: 13,
  },
  graphCard: {
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
  },
  graphTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.gray900,
  },
  graphSub: {
    fontSize: 11,
    color: Colors.gray500,
    marginTop: 4,
    marginBottom: 20,
  },
  graphContainer: {
    flexDirection: 'row',
    height: 140,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  columnWrapper: {
    alignItems: 'center',
    width: '12%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  columnTrack: {
    flex: 1,
    width: 8,
    backgroundColor: Colors.gray100,
    borderRadius: 4,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  columnBar: {
    width: '100%',
    backgroundColor: Colors.secondary,
    borderRadius: 4,
  },
  columnLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.gray600,
  },
  columnAmount: {
    fontSize: 8,
    color: Colors.gray500,
    marginTop: 2,
    fontWeight: '700',
  },
  transactionSection: {
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.gray900,
    marginBottom: 16,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  txIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.successBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txInfo: {
    flex: 1,
    marginLeft: 12,
  },
  txTitle: {
    fontSize: 13,
    fontWeight: '750',
    color: Colors.gray800,
  },
  txSub: {
    fontSize: 11,
    color: Colors.gray500,
    marginTop: 2,
  },
  txTime: {
    fontSize: 10,
    color: Colors.gray400,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.success,
  },
  emptyTx: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyTxText: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: 8,
  },
});

export default EarningsScreen;
