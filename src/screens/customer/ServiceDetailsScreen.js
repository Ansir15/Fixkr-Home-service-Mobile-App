import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, FlatList, Pressable, ActivityIndicator } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { SERVICES, CATEGORIES, getDbState } from '../../services/mockDb';
import ProviderCard from '../../components/ProviderCard';
import { useTheme } from '../../hooks/useTheme';
import { formatCurrency } from '../../utils/helpers';

export const ServiceDetailsScreen = ({ route, navigation }) => {
  const { serviceId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [service, setService] = useState(null);
  const [matchingProviders, setMatchingProviders] = useState([]);

  useEffect(() => {
    const srv = SERVICES.find(s => s.id === serviceId);
    setService(srv);
    if (srv) {
      const db = getDbState();
      const providers = db.users.filter(u =>
        u.role === 'provider' && u.skills && u.skills.includes(srv.category)
      );
      setMatchingProviders(providers);
    }
  }, [serviceId]);

  if (!service) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const categoryName = CATEGORIES.find(c => c.id === service.category)?.name || '';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.heroSection}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{categoryName}</Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={Colors.warning} />
            <Text style={styles.ratingText}>{service.rating.toFixed(1)} Rating</Text>
          </View>
        </View>
        <Text style={styles.title}>{service.title}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={18} color={Colors.primary} />
            <Text style={styles.metaText}>{service.duration}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="cash-outline" size={18} color={Colors.secondary} />
            <Text style={styles.metaText}>From {formatCurrency(service.price)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About this Service</Text>
        <Text style={styles.description}>{service.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select a Professional</Text>
        <Text style={styles.sectionSub}>Choose from top-rated providers available for this task</Text>
        <View style={styles.providersList}>
          {matchingProviders.length > 0 ? (
            matchingProviders.map((prov) => (
              <ProviderCard
                key={prov.id}
                provider={prov}
                onPress={() => navigation.navigate('ProviderDetails', {
                  providerId: prov.id,
                  preselectedServiceId: service.id,
                })}
              />
            ))
          ) : (
            <View style={styles.emptyProviders}>
              <Ionicons name="alert-circle-outline" size={36} color={Colors.gray400} />
              <Text style={styles.emptyProvidersText}>No specialists available for this service.</Text>
            </View>
          )}
        </View>
      </View>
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
      paddingBottom: 30,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    heroSection: {
      backgroundColor: theme.card,
      padding: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    badgeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    badge: {
      backgroundColor: Colors.primaryBackground,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
    },
    badgeText: {
      color: Colors.primary,
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    title: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.text,
      marginBottom: 16,
      lineHeight: 28,
    },
    metaRow: {
      flexDirection: 'row',
      gap: 20,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 16,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    metaText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '600',
      marginLeft: 6,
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
      marginBottom: 10,
    },
    sectionSub: {
      fontSize: 13,
      color: theme.textMuted,
      marginBottom: 16,
    },
    description: {
      fontSize: 14,
      color: theme.textSecondary,
      lineHeight: 22,
    },
    providersList: {
      marginTop: 8,
    },
    emptyProviders: {
      alignItems: 'center',
      paddingVertical: 30,
    },
    emptyProvidersText: {
      fontSize: 13,
      color: theme.textMuted,
      textAlign: 'center',
      marginTop: 8,
    },
  });

export default ServiceDetailsScreen;
