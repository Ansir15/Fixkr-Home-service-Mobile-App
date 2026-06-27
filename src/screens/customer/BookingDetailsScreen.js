import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import CustomButton from '../../components/CustomButton';
import { bookingService } from '../../services/bookingService';
import { useTheme } from '../../hooks/useTheme';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const BookingDetailsScreen = ({ route, navigation }) => {
  const { bookingId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getBookingDetails(bookingId);
      setBooking(data);
    } catch (err) {
      console.error('Error fetching booking details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [bookingId]);

  const handleCancel = () => {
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
              setCancelling(true);
              await bookingService.updateStatus(bookingId, Strings.statusCancelled);
              fetchDetails();
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.gray400} />
        <Text style={styles.notFoundText}>Booking not found.</Text>
      </View>
    );
  }

  // Define steps for Timeline
  const steps = [
    { title: 'Requested', status: Strings.statusPending, icon: 'receipt-outline' },
    { title: 'Accepted', status: Strings.statusAccepted, icon: 'checkmark-circle-outline' },
    { title: 'In Progress', status: Strings.statusActive, icon: 'construct-outline' },
    { title: 'Completed', status: Strings.statusCompleted, icon: 'ribbon-outline' },
  ];

  const getStepIndex = (status) => {
    if (status === Strings.statusCancelled) return -1;
    return steps.findIndex(s => s.status === status);
  };

  const currentStepIndex = getStepIndex(booking.status);

  const getStatusColors = (status) => {
    switch (status) {
      case Strings.statusCompleted:
        return { bg: Colors.successBackground, text: Colors.success };
      case Strings.statusCancelled:
        return { bg: Colors.dangerBackground, text: Colors.danger };
      case Strings.statusActive:
        return { bg: Colors.primaryBackground, text: Colors.primary };
      case Strings.statusAccepted:
        return { bg: Colors.infoBackground, text: Colors.info };
      default:
        return { bg: Colors.warningBackground, text: Colors.warning };
    }
  };

  const statusColors = getStatusColors(booking.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: statusColors.bg }]}>
        <Text style={[styles.statusText, { color: statusColors.text }]}>
          {booking.status}
        </Text>
        <Text style={styles.bookingId}>Booking ID: {booking.id}</Text>
      </View>

      {/* Progress Timeline */}
      {booking.status !== Strings.statusCancelled && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Progress Timeline</Text>
          <View style={styles.timeline}>
            {steps.map((step, index) => {
              const isPastOrCurrent = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;

              return (
                <View key={index} style={styles.timelineNode}>
                  {index < steps.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        index < currentStepIndex && styles.timelineLineActive,
                      ]}
                    />
                  )}
                  <View
                    style={[
                      styles.nodeIndicator,
                      isPastOrCurrent && styles.nodeIndicatorActive,
                      isCurrent && styles.nodeIndicatorCurrent,
                    ]}
                  >
                    <Ionicons
                      name={step.icon}
                      size={16}
                      color={isPastOrCurrent ? Colors.white : Colors.gray500}
                    />
                  </View>
                  <View style={styles.nodeContent}>
                    <Text style={[styles.nodeTitle, isPastOrCurrent && styles.nodeTitleActive]}>
                      {step.title}
                    </Text>
                    {isCurrent && (
                      <Text style={styles.nodeSubtitle}>Current Status</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {booking.status === Strings.statusCancelled && (
        <View style={styles.cancelledBanner}>
          <Ionicons name="close-circle" size={24} color={Colors.danger} />
          <Text style={styles.cancelledText}>This booking has been cancelled.</Text>
        </View>
      )}

      {/* Service Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Service Details</Text>
        <View style={styles.metaRow}>
          <Ionicons name="briefcase-outline" size={20} color={theme.primary} />
          <Text style={styles.metaText}>{booking.serviceName}</Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={20} color={theme.primary} />
          <Text style={styles.metaText}>{formatDate(booking.date)} at {booking.time}</Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={20} color={theme.primary} />
          <Text style={styles.metaText}>{booking.customerAddress}</Text>
        </View>
        {booking.notes ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesLabel}>Your Instructions:</Text>
            <Text style={styles.notesText}>{booking.notes}</Text>
          </View>
        ) : null}
      </View>

      {/* Provider Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Service Professional</Text>
        <View style={styles.providerRow}>
          <Image source={{ uri: booking.providerAvatar }} style={styles.providerAvatar} />
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>{booking.providerName}</Text>
            <Text style={styles.providerSub}>Certified Home Specialist</Text>
          </View>
          {booking.status !== Strings.statusCompleted && booking.status !== Strings.statusCancelled && (
            <Pressable
              style={styles.chatBtn}
              onPress={() => navigation.navigate('Chat', { bookingId: booking.id, title: booking.providerName })}
            >
              <Ionicons name="chatbubble-outline" size={20} color={theme.primary} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Invoice */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Summary</Text>
        <View style={styles.invoiceRow}>
          <Text style={styles.invoiceLabel}>Service Cost</Text>
          <Text style={styles.invoiceValue}>{formatCurrency(booking.price)}</Text>
        </View>
        <View style={styles.invoiceRow}>
          <Text style={styles.invoiceLabel}>Platform Fee</Text>
          <Text style={styles.invoiceValue}>$2.00</Text>
        </View>
        <View style={[styles.invoiceRow, styles.invoiceTotalRow]}>
          <Text style={styles.invoiceTotalLabel}>Total Paid</Text>
          <Text style={styles.invoiceTotalValue}>{formatCurrency(booking.price + 2.00)}</Text>
        </View>
      </View>

      {/* Cancel Action */}
      {booking.status === Strings.statusPending && (
        <CustomButton
          title="Cancel Booking"
          onPress={handleCancel}
          loading={cancelling}
          type="danger"
          style={styles.cancelButton}
        />
      )}
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingBottom: 40,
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
    statusBanner: {
      padding: 24,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    statusText: {
      fontSize: 18,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    bookingId: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 6,
      fontWeight: '600',
    },
    section: {
      backgroundColor: theme.card,
      padding: 24,
      marginTop: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 16,
    },
    cancelledBanner: {
      backgroundColor: Colors.dangerBackground,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      padding: 16,
      marginTop: 12,
    },
    cancelledText: {
      color: Colors.danger,
      fontWeight: '700',
      fontSize: 14,
    },
    timeline: {
      paddingLeft: 8,
    },
    timelineNode: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 20,
      position: 'relative',
    },
    timelineLine: {
      position: 'absolute',
      left: 15,
      top: 32,
      width: 2,
      height: 30,
      backgroundColor: theme.border,
      zIndex: 1,
    },
    timelineLineActive: {
      backgroundColor: Colors.primary,
    },
    nodeIndicator: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.border,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2,
    },
    nodeIndicatorActive: {
      backgroundColor: Colors.primaryLight,
    },
    nodeIndicatorCurrent: {
      backgroundColor: Colors.primary,
      borderWidth: 3,
      borderColor: Colors.primaryBackground,
    },
    nodeContent: {
      marginLeft: 16,
      justifyContent: 'center',
    },
    nodeTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textMuted,
    },
    nodeTitleActive: {
      color: theme.text,
      fontWeight: '700',
    },
    nodeSubtitle: {
      fontSize: 11,
      color: Colors.primary,
      fontWeight: '600',
      marginTop: 2,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    metaText: {
      fontSize: 14,
      color: theme.text,
      marginLeft: 12,
      fontWeight: '500',
      flex: 1,
    },
    notesBox: {
      backgroundColor: theme.inputBg,
      padding: 12,
      borderRadius: 10,
      marginTop: 6,
    },
    notesLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      marginBottom: 4,
    },
    notesText: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    providerRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    providerAvatar: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.inputBg,
    },
    providerInfo: {
      flex: 1,
      marginLeft: 14,
    },
    providerName: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.text,
    },
    providerSub: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 2,
    },
    chatBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: Colors.primaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    invoiceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    invoiceLabel: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    invoiceValue: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.text,
    },
    invoiceTotalRow: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 12,
      marginTop: 4,
      marginBottom: 0,
    },
    invoiceTotalLabel: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.text,
    },
    invoiceTotalValue: {
      fontSize: 18,
      fontWeight: '900',
      color: Colors.primary,
    },
    cancelButton: {
      margin: 24,
    },
  });

export default BookingDetailsScreen;
