import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Alert, Pressable, ActivityIndicator } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import CustomButton from '../../components/CustomButton';
import { useTheme } from '../../hooks/useTheme';
import { bookingService } from '../../services/bookingService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const JobDetailsScreen = ({ route, navigation }) => {
  const { bookingId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getBookingDetails(bookingId);
      setJob(data);
    } catch (err) {
      console.error('Error fetching job details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [bookingId]);

  const handleUpdateStatus = async (newStatus) => {
    const labels = {
      [Strings.statusAccepted]: 'Accept this booking request?',
      [Strings.statusActive]: 'Mark job as started?',
      [Strings.statusCompleted]: 'Mark job as completed?',
      [Strings.statusCancelled]: 'Decline this booking request?',
    };

    Alert.alert(
      'Confirm Action',
      labels[newStatus] || `Update status to ${newStatus}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              setUpdating(true);
              await bookingService.updateStatus(bookingId, newStatus);
              fetchJobDetails();
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.secondary} />
        <Text style={styles.loadingText}>Loading job details...</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.gray400} />
        <Text style={styles.notFoundText}>Job not found.</Text>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case Strings.statusPending: return Colors.warning;
      case Strings.statusAccepted: return Colors.info;
      case Strings.statusActive: return Colors.primary;
      case Strings.statusCompleted: return Colors.success;
      default: return Colors.danger;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Status Header */}
        <View style={styles.statusBox}>
          <Text style={styles.jobId}>{job.id}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(job.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(job.status) }]}>{job.status}</Text>
          </View>
        </View>

        {/* Client Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Information</Text>
          <View style={styles.clientRow}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{job.customerName?.[0]?.toUpperCase()}</Text>
            </View>
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>{job.customerName}</Text>
              <Text style={styles.clientPhone}>{job.customerPhone}</Text>
            </View>
            {job.status !== Strings.statusCompleted && job.status !== Strings.statusCancelled && (
              <Pressable
                style={styles.chatBtn}
                onPress={() => navigation.navigate('Chat', { bookingId: job.id, title: job.customerName })}
              >
                <Ionicons name="chatbubble-outline" size={20} color={Colors.secondary} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Schedule & Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Schedule & Location</Text>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={20} color={Colors.secondary} />
            <Text style={styles.detailText}>{formatDate(job.date)} at {job.time}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={20} color={Colors.secondary} />
            <Text style={styles.detailText}>{job.customerAddress}</Text>
          </View>
        </View>

        {/* Task Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Task Requested</Text>
          <Text style={styles.taskTitle}>{job.serviceName}</Text>
          {job.notes ? (
            <View style={styles.notesContainer}>
              <Text style={styles.notesHeader}>Customer Instructions:</Text>
              <Text style={styles.notesText}>{job.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Payout */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payout Breakdown</Text>
          <View style={styles.invoiceRow}>
            <Text style={styles.invoiceLabel}>Service Rate</Text>
            <Text style={styles.invoiceVal}>{formatCurrency(job.price)}</Text>
          </View>
          <View style={[styles.invoiceRow, styles.invoiceTotalRow]}>
            <Text style={styles.invoiceTotalLabel}>Your Net Earnings</Text>
            <Text style={styles.invoiceTotalVal}>{formatCurrency(job.price)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Footer */}
      <View style={styles.footer}>
        {job.status === Strings.statusPending && (
          <View style={styles.footerRow}>
            <CustomButton
              title="Decline"
              onPress={() => handleUpdateStatus(Strings.statusCancelled)}
              type="outline"
              style={styles.declineBtn}
              loading={updating}
            />
            <CustomButton
              title="Accept Request"
              onPress={() => handleUpdateStatus(Strings.statusAccepted)}
              type="secondary"
              style={styles.acceptBtn}
              loading={updating}
            />
          </View>
        )}

        {job.status === Strings.statusAccepted && (
          <CustomButton
            title="▶  Start Job Now"
            onPress={() => handleUpdateStatus(Strings.statusActive)}
            type="secondary"
            loading={updating}
          />
        )}

        {job.status === Strings.statusActive && (
          <CustomButton
            title="✓  Mark as Completed"
            onPress={() => handleUpdateStatus(Strings.statusCompleted)}
            style={{ backgroundColor: Colors.success }}
            loading={updating}
          />
        )}

        {job.status === Strings.statusCompleted && (
          <View style={styles.completedNotice}>
            <Ionicons name="checkmark-circle" size={22} color={Colors.success} />
            <Text style={styles.completedNoticeText}>Job completed — payment received!</Text>
          </View>
        )}

        {job.status === Strings.statusCancelled && (
          <View style={styles.cancelledNotice}>
            <Ionicons name="close-circle" size={22} color={Colors.danger} />
            <Text style={styles.cancelledNoticeText}>This job was declined or cancelled.</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingBottom: 110,
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: theme.textMuted,
    },
    notFoundText: {
      marginTop: 12,
      fontSize: 15,
      color: theme.textMuted,
      fontWeight: '600',
    },
    statusBox: {
      backgroundColor: theme.card,
      padding: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    jobId: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textMuted,
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '800',
      textTransform: 'uppercase',
    },
    section: {
      backgroundColor: theme.card,
      padding: 24,
      marginTop: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 16,
    },
    clientRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatarPlaceholder: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: Colors.secondaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarInitial: {
      fontSize: 18,
      fontWeight: '700',
      color: Colors.secondary,
    },
    clientInfo: {
      flex: 1,
      marginLeft: 14,
    },
    clientName: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.text,
    },
    clientPhone: {
      fontSize: 13,
      color: theme.textMuted,
      marginTop: 2,
    },
    chatBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: Colors.secondaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    detailText: {
      fontSize: 14,
      color: theme.text,
      marginLeft: 12,
      fontWeight: '500',
      flex: 1,
    },
    taskTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
    },
    notesContainer: {
      backgroundColor: theme.inputBg,
      padding: 12,
      borderRadius: 10,
      marginTop: 12,
    },
    notesHeader: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
      marginBottom: 4,
    },
    notesText: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    invoiceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    invoiceLabel: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    invoiceVal: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.text,
    },
    invoiceTotalRow: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 12,
      marginTop: 6,
    },
    invoiceTotalLabel: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.text,
    },
    invoiceTotalVal: {
      fontSize: 18,
      fontWeight: '900',
      color: Colors.secondary,
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.card,
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    footerRow: {
      flexDirection: 'row',
      gap: 12,
    },
    declineBtn: {
      flex: 1,
    },
    acceptBtn: {
      flex: 2,
    },
    completedNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
    },
    completedNoticeText: {
      color: Colors.success,
      fontWeight: '700',
      fontSize: 14,
    },
    cancelledNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
    },
    cancelledNoticeText: {
      color: Colors.danger,
      fontWeight: '700',
      fontSize: 14,
    },
  });

export default JobDetailsScreen;
