import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, Pressable, ActivityIndicator } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import CustomButton from '../../components/CustomButton';
import { getProviderProfile } from '../../services/providerService';
import { SERVICES, CATEGORIES } from '../../services/mockDb';
import { useTheme } from '../../hooks/useTheme';
import { formatCurrency } from '../../utils/helpers';

export const ProviderDetailsScreen = ({ route, navigation }) => {
  const { providerId, preselectedServiceId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [provider, setProvider] = useState(null);
  const [servicesOffered, setServicesOffered] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      const profile = await getProviderProfile(providerId);
      setProvider(profile);
      if (profile) {
        const srvList = SERVICES.filter(s => profile.skills.includes(s.category));
        setServicesOffered(srvList);
      }
    };
    fetchProfile();
  }, [providerId]);

  if (!provider) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const activeService = SERVICES.find(s => s.id === preselectedServiceId) || servicesOffered[0];

  const mockReviews = [
    { id: 'r1', name: 'Aliza K.', rating: 5, date: '1 week ago', text: 'Highly professional! Arrived on time and did a fantastic job.' },
    { id: 'r2', name: 'Michael T.', rating: 4, date: '2 weeks ago', text: 'Very polite and efficient. Explained the problem clearly and fixed it. Will book again.' },
    { id: 'r3', name: 'Zack R.', rating: 5, date: '1 month ago', text: 'Excellent service! Extremely clean and quick. Thank you!' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: provider.avatar }} style={styles.avatar} />
          <Text style={styles.name}>{provider.name}</Text>
          <Text style={styles.specialty}>
            Specialist in {provider.skills.map(s => CATEGORIES.find(c => c.id === s)?.name).filter(Boolean).join(', ')}
          </Text>
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <View style={styles.statIconRow}>
                <Ionicons name="star" size={15} color={Colors.warning} />
                <Text style={styles.statVal}>{provider.rating.toFixed(1)}</Text>
              </View>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statVal}>{provider.reviewsCount || 10}</Text>
              <Text style={styles.statLabel}>Jobs Done</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: Colors.secondary }]}>${provider.rate}/hr</Text>
              <Text style={styles.statLabel}>Hourly Rate</Text>
            </View>
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Professional</Text>
          <Text style={styles.bioText}>{provider.bio}</Text>
        </View>

        {/* Selected Service */}
        {activeService && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Selected Service</Text>
            <View style={styles.serviceBox}>
              <View style={styles.serviceHeader}>
                <Text style={styles.serviceTitle}>{activeService.title}</Text>
                <Text style={styles.servicePrice}>{formatCurrency(activeService.price)}</Text>
              </View>
              <Text style={styles.serviceDesc}>{activeService.description}</Text>
              <View style={styles.serviceDuration}>
                <Ionicons name="time-outline" size={14} color={theme.textMuted} />
                <Text style={styles.serviceDurationText}>Duration: {activeService.duration}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Reviews */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Reviews ({provider.reviewsCount || 3})</Text>
          {mockReviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewerName}>{rev.name}</Text>
                <Text style={styles.reviewDate}>{rev.date}</Text>
              </View>
              <View style={styles.reviewStars}>
                {Array(rev.rating).fill(0).map((_, i) => (
                  <Ionicons key={i} name="star" size={12} color={Colors.warning} />
                ))}
              </View>
              <Text style={styles.reviewText}>{rev.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Book CTA */}
      <View style={styles.bottomBar}>
        <CustomButton
          title={activeService ? `Book — ${activeService.title}` : 'Book Appointment'}
          onPress={() => navigation.navigate('BookService', {
            providerId: provider.id,
            serviceId: activeService?.id,
          })}
          type="primary"
        />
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
      paddingBottom: 100,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    profileHeader: {
      backgroundColor: theme.card,
      alignItems: 'center',
      padding: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.inputBg,
      marginBottom: 14,
    },
    name: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.text,
    },
    specialty: {
      fontSize: 13,
      color: theme.textMuted,
      textAlign: 'center',
      marginTop: 6,
      paddingHorizontal: 20,
    },
    statsBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.inputBg,
      paddingVertical: 12,
      borderRadius: 16,
      width: '100%',
      marginTop: 20,
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
      flex: 1,
    },
    statIconRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statVal: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.text,
      marginLeft: 3,
    },
    statLabel: {
      fontSize: 11,
      color: theme.textMuted,
      fontWeight: '500',
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      height: 24,
      backgroundColor: theme.border,
    },
    section: {
      backgroundColor: theme.card,
      marginTop: 12,
      padding: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 12,
    },
    bioText: {
      fontSize: 14,
      color: theme.textSecondary,
      lineHeight: 22,
    },
    serviceBox: {
      backgroundColor: Colors.primaryBackground,
      borderWidth: 1,
      borderColor: Colors.primary + '30',
      borderRadius: 12,
      padding: 16,
    },
    serviceHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    serviceTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: Colors.gray800,
      flex: 1,
      paddingRight: 10,
    },
    servicePrice: {
      fontSize: 16,
      fontWeight: '800',
      color: Colors.primary,
    },
    serviceDesc: {
      fontSize: 13,
      color: Colors.gray600,
      lineHeight: 18,
      marginBottom: 10,
    },
    serviceDuration: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    serviceDurationText: {
      fontSize: 12,
      color: theme.textMuted,
      marginLeft: 4,
      fontWeight: '500',
    },
    reviewCard: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingVertical: 12,
    },
    reviewHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    reviewerName: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.text,
    },
    reviewDate: {
      fontSize: 11,
      color: theme.textMuted,
    },
    reviewStars: {
      flexDirection: 'row',
      marginVertical: 4,
    },
    reviewText: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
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
  });

export default ProviderDetailsScreen;
