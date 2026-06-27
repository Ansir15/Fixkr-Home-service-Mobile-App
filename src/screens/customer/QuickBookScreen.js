import React, { useEffect, useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Image,
} from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import CustomButton from '../../components/CustomButton';
import InputField from '../../components/InputField';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { bookingService } from '../../services/bookingService';
import { SERVICES, CATEGORIES, getDbState } from '../../services/mockDb';
import { formatCurrency } from '../../utils/helpers';
import { showAlert } from '../../utils/confirmDialog';

export const QuickBookScreen = ({ route, navigation }) => {
  const { serviceId } = route.params;
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const service = useMemo(() => SERVICES.find((s) => s.id === serviceId), [serviceId]);

  const provider = useMemo(() => {
    if (!service) return null;
    const db = getDbState();
    return (
      db.users.find(
        (u) => u.role === 'provider' && u.skills?.includes(service.category)
      ) || null
    );
  }, [service]);

  const datesList = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dates = [];
    for (let i = 0; i < 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push({
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : days[d.getDay()],
        dayNum: d.getDate(),
        isoString: d.toISOString().split('T')[0],
      });
    }
    return dates;
  }, []);

  const timeSlots = ['09:00 AM', '12:00 PM', '03:00 PM', '06:00 PM'];

  const [selectedDate, setSelectedDate] = useState(datesList[0]?.isoString);
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [address, setAddress] = useState(user?.address || '');
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorAddress, setErrorAddress] = useState('');

  const categoryName = CATEGORIES.find((c) => c.id === service?.category)?.name || '';

  useEffect(() => {
    if (route.params?.selectedAddress) {
      setAddress(route.params.selectedAddress);
      setErrorAddress('');
    }
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
    }
  }, [route.params?.selectedAddress, route.params?.selectedLocation]);

  const openMapPicker = () => {
    navigation.navigate('MapPicker', {
      returnScreen: 'QuickBook',
      returnParams: { serviceId },
      serviceId,
      address,
      location,
    });
  };

  const handleBook = async () => {
    if (!service || !provider) {
      showAlert('Unavailable', 'No provider available for this service right now.');
      return;
    }
    if (!address.trim()) {
      setErrorAddress('Please enter your service address.');
      return;
    }

    setLoading(true);
    try {
      await bookingService.createBooking({
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone || '',
        customerAddress: address.trim(),
        customerLocation: location,
        serviceId: service.id,
        serviceName: service.title,
        category: service.category,
        providerId: provider.id,
        providerName: provider.name,
        providerAvatar: provider.avatar,
        price: service.price,
        date: selectedDate,
        time: selectedTime,
        notes: '',
      });

      showAlert(
        'Booking Confirmed!',
        `Your ${service.title} booking with ${provider.name} is submitted. Check the Bookings tab for status.`
      );
      navigation.getParent()?.navigate('BookingsTab');
    } catch (err) {
      showAlert('Booking Failed', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!service) {
    return (
      <View style={styles.center}>
        <Text style={{ color: theme.text }}>Service not found.</Text>
      </View>
    );
  }

  if (!provider) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.textMuted} />
        <Text style={[styles.emptyText, { color: theme.text }]}>
          No provider available for this service.
        </Text>
        <CustomButton title="Go Back" onPress={() => navigation.goBack()} type="outline" style={{ marginTop: 20, width: 200 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Service summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.iconBox}>
              <Ionicons name="briefcase-outline" size={28} color={Colors.primary} />
            </View>
            <View style={styles.summaryInfo}>
              <Text style={styles.category}>{categoryName}</Text>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.price}>{formatCurrency(service.price)}</Text>
            </View>
          </View>
          <View style={styles.providerRow}>
            <Image source={{ uri: provider.avatar }} style={styles.avatar} />
            <View>
              <Text style={styles.providerName}>{provider.name}</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color={Colors.warning} />
                <Text style={styles.rating}>{provider.rating.toFixed(1)} · Auto-assigned</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Step 1: Date */}
        <Text style={styles.stepLabel}>1. Pick a Date</Text>
        <View style={styles.chipRow}>
          {datesList.map((d) => {
            const selected = selectedDate === d.isoString;
            return (
              <Pressable
                key={d.isoString}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setSelectedDate(d.isoString)}
              >
                <Text style={[styles.chipLabel, selected && styles.chipTextSelected]}>{d.label}</Text>
                <Text style={[styles.chipSub, selected && styles.chipTextSelected]}>{d.dayNum}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Step 2: Time */}
        <Text style={styles.stepLabel}>2. Pick a Time</Text>
        <View style={styles.chipRow}>
          {timeSlots.map((time) => {
            const selected = selectedTime === time;
            return (
              <Pressable
                key={time}
                style={[styles.timeChip, selected && styles.chipSelected]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={[styles.timeText, selected && styles.chipTextSelected]}>{time}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Step 3: Address */}
        <View style={styles.stepTitleRow}>
          <Text style={styles.stepLabelNoMargin}>3. Your Address</Text>
          <Pressable style={styles.mapButton} onPress={openMapPicker}>
            <Ionicons name="map-outline" size={16} color={Colors.primary} />
            <Text style={styles.mapButtonText}>Set on Map</Text>
          </Pressable>
        </View>
        <InputField
          placeholder="Enter your home address..."
          value={address}
          onChangeText={(t) => {
            setAddress(t);
            if (errorAddress) setErrorAddress('');
          }}
          icon="location-outline"
          error={errorAddress}
        />
        {location && (
          <Text style={styles.locationHint}>
            Map pin selected: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
          </Text>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalVal}>{formatCurrency(service.price + 2)}</Text>
        </View>
        <CustomButton
          title={loading ? 'Booking...' : 'Confirm Booking'}
          onPress={handleBook}
          loading={loading}
          type="primary"
        />
      </View>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    scroll: { padding: 20, paddingBottom: 120 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: theme.background },
    emptyText: { fontSize: 15, marginTop: 12, textAlign: 'center' },
    summaryCard: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 24,
    },
    summaryTop: { flexDirection: 'row', marginBottom: 16 },
    iconBox: {
      width: 56,
      height: 56,
      borderRadius: 14,
      backgroundColor: Colors.primaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    summaryInfo: { flex: 1 },
    category: { fontSize: 11, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase' },
    serviceTitle: { fontSize: 18, fontWeight: '800', color: theme.text, marginTop: 2 },
    price: { fontSize: 20, fontWeight: '900', color: Colors.primary, marginTop: 4 },
    providerRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.border },
    avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: theme.inputBg },
    providerName: { fontSize: 14, fontWeight: '700', color: theme.text },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    rating: { fontSize: 12, color: theme.textMuted, marginLeft: 4 },
    stepLabel: { fontSize: 15, fontWeight: '800', color: theme.text, marginBottom: 12, marginTop: 8 },
    stepTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      marginTop: 8,
      gap: 12,
    },
    stepLabelNoMargin: { fontSize: 15, fontWeight: '800', color: theme.text },
    mapButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: Colors.primaryBackground,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
    },
    mapButtonText: {
      fontSize: 12,
      fontWeight: '800',
      color: Colors.primary,
    },
    locationHint: {
      fontSize: 11,
      color: theme.textMuted,
      marginTop: 6,
      marginBottom: 4,
    },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
    chip: {
      flex: 1,
      minWidth: '28%',
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 14,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    chipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    chipLabel: { fontSize: 12, fontWeight: '600', color: theme.textSecondary },
    chipSub: { fontSize: 20, fontWeight: '800', color: theme.text, marginTop: 2 },
    chipTextSelected: { color: Colors.white },
    timeChip: {
      width: '47%',
      backgroundColor: theme.card,
      borderRadius: 10,
      padding: 14,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    timeText: { fontSize: 13, fontWeight: '700', color: theme.text },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.card,
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    totalLabel: { fontSize: 14, color: theme.textSecondary, fontWeight: '600' },
    totalVal: { fontSize: 20, fontWeight: '900', color: Colors.primary },
  });

export default QuickBookScreen;
