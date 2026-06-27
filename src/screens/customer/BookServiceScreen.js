import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import CustomButton from '../../components/CustomButton';
import InputField from '../../components/InputField';
import Ionicons from '../../components/HumanIcon';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { bookingService } from '../../services/bookingService';
import { SERVICES, getDbState } from '../../services/mockDb';
import { formatCurrency } from '../../utils/helpers';

export const BookServiceScreen = ({ route, navigation }) => {
  const { providerId, serviceId } = route.params;
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  
  const [service] = useState(() => SERVICES.find(s => s.id === serviceId));
  const [provider] = useState(() => getDbState().users.find(u => u.id === providerId));

  // Calendar Day Generation (next 7 days)
  const generateDates = () => {
    const dates = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push({
        dayName: days[d.getDay()],
        dayNum: d.getDate(),
        isoString: d.toISOString().split('T')[0],
      });
    }
    return dates;
  };

  const datesList = generateDates();
  const timeSlots = ['09:00 AM', '10:30 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:00 PM'];

  const [selectedDate, setSelectedDate] = useState(datesList[0].isoString);
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [address, setAddress] = useState(user?.address || '');
  const [location, setLocation] = useState(null);
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorAddress, setErrorAddress] = useState('');

  const platformFee = 2.00;
  const totalPrice = (service?.price || 0) + platformFee;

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
      returnScreen: 'BookService',
      returnParams: { providerId, serviceId },
      providerId,
      serviceId,
      address,
      location,
    });
  };

  const handleConfirmBooking = async () => {
    if (!address.trim()) {
      setErrorAddress('Please enter a delivery address.');
      return;
    }
    setErrorAddress('');
    setLoading(true);

    try {
      await bookingService.createBooking({
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        customerAddress: address,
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
        notes: notes,
      });

      setLoading(false);
      Alert.alert(
        '✅ Booking Confirmed!',
        `Your booking for "${service.title}" has been submitted successfully. The provider will confirm shortly.`,
        [
          {
            text: 'View My Bookings',
            onPress: () => {
              // Pop back to root of home stack, then switch tab
              navigation.popToTop();
              navigation.getParent()?.navigate('BookingsTab');
            },
          },
          { text: 'OK' },
        ]
      );
    } catch (err) {
      setLoading(false);
      Alert.alert('Booking Error', err.message);
    }
  };

  if (!service || !provider) {
    return (
      <View style={styles.errorContainer}>
        <Text>Service details missing.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Date Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateSlider}>
            {datesList.map((d, index) => {
              const isSelected = selectedDate === d.isoString;
              return (
                <Pressable
                  key={index}
                  style={[
                    styles.dateBox,
                    isSelected && styles.dateBoxSelected,
                  ]}
                  onPress={() => setSelectedDate(d.isoString)}
                >
                  <Text style={[styles.dateDayName, isSelected && styles.dateTextSelected]}>{d.dayName}</Text>
                  <Text style={[styles.dateDayNum, isSelected && styles.dateTextSelected]}>{d.dayNum}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Time Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time Slot</Text>
          <View style={styles.timeGrid}>
            {timeSlots.map((time, index) => {
              const isSelected = selectedTime === time;
              return (
                <Pressable
                  key={index}
                  style={[
                    styles.timeBox,
                    isSelected && styles.timeBoxSelected,
                  ]}
                  onPress={() => setSelectedTime(time)}
                >
                  <Text style={[styles.timeText, isSelected && styles.timeTextSelected]}>{time}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={styles.sectionTitleInline}>Service Address</Text>
            <Pressable style={styles.mapButton} onPress={openMapPicker}>
              <Ionicons name="map-outline" size={16} color={Colors.primary} />
              <Text style={styles.mapButtonText}>Set on Map</Text>
            </Pressable>
          </View>
          <InputField
            placeholder="Enter full address details..."
            value={address}
            onChangeText={(text) => {
              setAddress(text);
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
        </View>

        {/* Work Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Instructions (Optional)</Text>
          <InputField
            placeholder="Add any specific details, gate codes, or requirements..."
            value={notes}
            onChangeText={setNotes}
            icon="document-text-outline"
            multiline
            numberOfLines={3}
            inputStyle={{ height: 80, textAlignVertical: 'top', paddingVertical: 8 }}
          />
        </View>

        {/* Booking Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Summary</Text>
          <View style={styles.receipt}>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>{service.title}</Text>
              <Text style={styles.receiptVal}>{formatCurrency(service.price)}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Platform Booking Fee</Text>
              <Text style={styles.receiptVal}>{formatCurrency(platformFee)}</Text>
            </View>
            <View style={[styles.receiptRow, styles.receiptTotalRow]}>
              <Text style={styles.receiptTotalLabel}>Total Pay</Text>
              <Text style={styles.receiptTotalVal}>{formatCurrency(totalPrice)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer Booking CTA */}
      <View style={styles.bottomBar}>
        <CustomButton
          title={Strings.confirmButton}
          onPress={handleConfirmBooking}
          loading={loading}
          type="primary"
          style={styles.confirmBtn}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: theme.card,
    padding: 20,
    marginTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '850',
    color: theme.text,
    marginBottom: 12,
  },
  sectionTitleInline: {
    fontSize: 15,
    fontWeight: '850',
    color: theme.text,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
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
  },
  dateSlider: {
    paddingRight: 12,
  },
  dateBox: {
    width: 60,
    height: 74,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    backgroundColor: Colors.white,
  },
  dateBoxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateDayName: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.gray500,
    textTransform: 'uppercase',
  },
  dateDayNum: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.gray800,
    marginTop: 4,
  },
  dateTextSelected: {
    color: Colors.white,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeBox: {
    width: '31%',
    height: 40,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  timeBoxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray700,
  },
  timeTextSelected: {
    color: Colors.white,
  },
  receipt: {
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    padding: 16,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  receiptLabel: {
    fontSize: 13,
    color: Colors.gray600,
  },
  receiptVal: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray800,
  },
  receiptTotalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.gray300,
    paddingTop: 12,
    marginTop: 6,
    marginBottom: 0,
  },
  receiptTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.gray900,
  },
  receiptTotalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.primary,
  },
  bottomBar: {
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
  confirmBtn: {
    backgroundColor: theme.primary,
  },
});

export default BookServiceScreen;
