import React from 'react';
import { StyleSheet, Text, View, Image, Pressable } from 'react-native';
import Ionicons from './HumanIcon';
import Colors from '../constants/Colors';
import Strings from '../constants/Strings';
import { formatCurrency, formatDate } from '../utils/helpers';

const BookingCard = ({
  booking,
  role = 'customer',
  onPress,
  onCancel,
  onAccept,
  onUpdateStatus, // For intermediate provider states
  onChat,
}) => {
  const isCustomer = role === 'customer';
  
  // Choose status colors
  const getStatusStyle = (status) => {
    switch (status) {
      case Strings.statusPending:
        return { bg: Colors.warningBackground, text: Colors.warning, border: Colors.warning };
      case Strings.statusAccepted:
        return { bg: Colors.infoBackground, text: Colors.info, border: Colors.info };
      case Strings.statusActive:
        return { bg: Colors.primaryBackground, text: Colors.primary, border: Colors.primary };
      case Strings.statusCompleted:
        return { bg: Colors.successBackground, text: Colors.success, border: Colors.success };
      case Strings.statusCancelled:
      default:
        return { bg: Colors.dangerBackground, text: Colors.danger, border: Colors.danger };
    }
  };

  const statusStyle = getStatusStyle(booking.status);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: statusStyle.border },
        pressed && styles.pressed,
      ]}
    >
      {/* Header Row: ID and Status */}
      <View style={styles.header}>
        <Text style={styles.bookingId}>{booking.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>{booking.status}</Text>
        </View>
      </View>

      {/* Body: Service and Details */}
      <Text style={styles.serviceName}>{booking.serviceName}</Text>
      
      <View style={styles.dateTimeRow}>
        <Ionicons name="calendar-outline" size={14} color={Colors.gray500} />
        <Text style={styles.dateTimeText}>{formatDate(booking.date)} at {booking.time}</Text>
      </View>

      {/* Target User (Provider or Customer details) */}
      <View style={styles.userSection}>
        <Image
          source={{ uri: isCustomer ? booking.providerAvatar : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200' }}
          style={styles.userAvatar}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userLabel}>{isCustomer ? 'Provider' : 'Customer'}</Text>
          <Text style={styles.userName}>{isCustomer ? booking.providerName : booking.customerName}</Text>
        </View>
        <Text style={styles.price}>{formatCurrency(booking.price)}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {onChat && (booking.status !== Strings.statusCompleted && booking.status !== Strings.statusCancelled) && (
          <Pressable style={[styles.btn, styles.btnOutline]} onPress={onChat}>
            <Ionicons name="chatbubble-outline" size={16} color={Colors.primary} />
            <Text style={styles.btnOutlineText}>Chat</Text>
          </Pressable>
        )}

        {/* Customer Pending -> Cancel */}
        {isCustomer && booking.status === Strings.statusPending && onCancel && (
          <Pressable style={[styles.btn, styles.btnDanger]} onPress={onCancel}>
            <Text style={styles.btnDangerText}>Cancel</Text>
          </Pressable>
        )}

        {/* Provider Pending -> Accept */}
        {!isCustomer && booking.status === Strings.statusPending && onAccept && (
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onAccept}>
            <Text style={styles.btnPrimaryText}>Accept Job</Text>
          </Pressable>
        )}

        {/* Provider Accepted -> Start Work */}
        {!isCustomer && booking.status === Strings.statusAccepted && onUpdateStatus && (
          <Pressable 
            style={[styles.btn, styles.btnSecondary]} 
            onPress={() => onUpdateStatus(booking.id, Strings.statusActive)}
          >
            <Text style={styles.btnSecondaryText}>Start Job</Text>
          </Pressable>
        )}

        {/* Provider Active -> Complete */}
        {!isCustomer && booking.status === Strings.statusActive && onUpdateStatus && (
          <Pressable 
            style={[styles.btn, styles.btnSuccess]} 
            onPress={() => onUpdateStatus(booking.id, Strings.statusCompleted)}
          >
            <Text style={styles.btnSuccessText}>Complete Job</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 5,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.98,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingId: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.gray500,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.gray900,
    marginBottom: 6,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateTimeText: {
    fontSize: 13,
    color: Colors.gray600,
    marginLeft: 6,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray100,
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.gray200,
  },
  userInfo: {
    flex: 1,
    marginLeft: 10,
  },
  userLabel: {
    fontSize: 10,
    color: Colors.gray500,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  userName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray800,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.gray900,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btn: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: 'transparent',
  },
  btnOutlineText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
  },
  btnPrimaryText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  btnSecondary: {
    backgroundColor: Colors.secondary,
  },
  btnSecondaryText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  btnSuccess: {
    backgroundColor: Colors.success,
  },
  btnSuccessText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  btnDanger: {
    backgroundColor: Colors.dangerBackground,
  },
  btnDangerText: {
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default BookingCard;
