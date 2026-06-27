import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { getDbState, CATEGORIES, SERVICES } from '../../services/mockDb';
import ProviderCard from '../../components/ProviderCard';
import { formatCurrency } from '../../utils/helpers';

const POPULAR_SERVICES = SERVICES.slice(0, 4);

export const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [providers, setProviders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      const db = getDbState();
      setProviders(db.users.filter((u) => u.role === Strings.roleProvider));
      const unreads = db.notifications.filter((n) => n.userId === user?.id && !n.read).length;
      setUnreadNotificationsCount(unreads);
    }, [user?.id])
  );

  const handleSearch = (text) => {
    setSearchQuery(text);
    const db = getDbState();
    const all = db.users.filter((u) => u.role === Strings.roleProvider);
    if (!text.trim()) {
      setProviders(all);
      return;
    }
    const q = text.toLowerCase();
    setProviders(
      all.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q)) ||
          (p.bio && p.bio.toLowerCase().includes(q))
      )
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.welcomeRow}>
          <View>
            <Text style={styles.welcomeSub}>Welcome back</Text>
            <Text style={styles.welcomeName}>{user?.name || 'Guest'}</Text>
          </View>
          <Pressable
            style={styles.bellBtn}
            onPress={() => navigation.getParent()?.navigate('NotificationsTab')}
          >
            <Ionicons name="notifications-outline" size={24} color={theme.text} />
            {unreadNotificationsCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>{unreadNotificationsCount}</Text>
              </View>
            )}
          </Pressable>
        </View>
        <View style={styles.locationContainer}>
          <Ionicons name="location-sharp" size={14} color={Colors.primary} />
          <Text style={styles.locationText} numberOfLines={1}>
            {user?.address || 'Set address in Profile'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchSection}>
          <Ionicons name="search-outline" size={20} color={theme.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search cleaning, plumbing, AC..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>

        {/* Quick Book - 1 tap booking */}
        <View style={styles.sectionHeader}>
          <View style={styles.titleWithIcon}>
            <View style={styles.sectionMark}>
              <Ionicons name="flash-outline" size={14} color={Colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Book in 1 Tap</Text>
          </View>
          <Text style={styles.sectionSub}>Tap Book, done in 30 seconds</Text>
        </View>

        {POPULAR_SERVICES.map((service) => {
          const cat = CATEGORIES.find((c) => c.id === service.category);
          return (
            <Pressable
              key={service.id}
              style={styles.quickBookCard}
              onPress={() => navigation.navigate('QuickBook', { serviceId: service.id })}
            >
              <View style={[styles.quickIcon, { backgroundColor: (cat?.color || Colors.primary) + '20' }]}>
                <Ionicons name={cat?.icon || 'construct-outline'} size={22} color={cat?.color || Colors.primary} />
              </View>
              <View style={styles.quickInfo}>
                <Text style={styles.quickTitle}>{service.title}</Text>
                <Text style={styles.quickMeta}>{service.duration} / {formatCurrency(service.price)}</Text>
              </View>
              <View style={styles.bookBtn}>
                <Text style={styles.bookBtnText}>Book</Text>
                <Ionicons name="arrow-forward" size={14} color={Colors.white} />
              </View>
            </Pressable>
          );
        })}

        {/* Categories */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Pressable onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.seeAllText}>See All</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesList}>
          {CATEGORIES.map((item) => (
            <Pressable
              key={item.id}
              style={styles.categoryItem}
              onPress={() => navigation.navigate('Categories', { selectedCategoryId: item.id })}
            >
              <View style={[styles.categoryIconContainer, { backgroundColor: item.color + '18' }]}>
                <Ionicons name={item.icon} size={26} color={item.color} />
              </View>
              <Text style={styles.categoryName}>{item.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Providers */}
        <Text style={styles.sectionTitle}>Top Providers</Text>
        {providers.length > 0 ? (
          providers.map((item) => (
            <ProviderCard
              key={item.id}
              provider={item}
              onPress={() => navigation.navigate('ProviderDetails', { providerId: item.id })}
            />
          ))
        ) : (
          <View style={styles.noProviders}>
            <Ionicons name="people-outline" size={40} color={theme.textMuted} />
            <Text style={styles.noProvidersText}>No providers found.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    header: {
      backgroundColor: theme.card,
      paddingTop: 56,
      paddingBottom: 18,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    welcomeSub: { fontSize: 13, color: theme.textMuted, fontWeight: '700' },
    welcomeName: { fontSize: 24, fontWeight: '900', color: theme.text },
    bellBtn: {
      padding: 10,
      backgroundColor: theme.inputBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },
    bellBadge: {
      position: 'absolute', top: 4, right: 4,
      backgroundColor: Colors.accent, width: 16, height: 16, borderRadius: 8,
      justifyContent: 'center', alignItems: 'center',
    },
    bellBadgeText: { color: Colors.white, fontSize: 9, fontWeight: '800' },
    locationContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    locationText: { fontSize: 12, color: theme.textSecondary, marginLeft: 4, flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },
    searchSection: {
      flexDirection: 'row', alignItems: 'center', gap: 10,
      backgroundColor: theme.card, borderRadius: 16, paddingHorizontal: 14, height: 52,
      marginTop: 16, borderWidth: 1, borderColor: theme.border,
    },
    searchInput: { flex: 1, fontSize: 14, color: theme.text },
    sectionHeader: { marginTop: 24, marginBottom: 12 },
    sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 12 },
    titleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sectionMark: {
      width: 26,
      height: 26,
      borderRadius: 9,
      backgroundColor: Colors.primaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sectionTitle: { fontSize: 18, fontWeight: '900', color: theme.text },
    sectionSub: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
    seeAllText: { color: Colors.primary, fontSize: 13, fontWeight: '700' },
    quickBookCard: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: theme.card, borderRadius: 16, padding: 14, marginBottom: 10,
      borderWidth: 1, borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
      elevation: 2,
    },
    quickIcon: {
      width: 50,
      height: 50,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    quickInfo: { flex: 1 },
    quickTitle: { fontSize: 14, fontWeight: '700', color: theme.text },
    quickMeta: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
    bookBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
    },
    bookBtnText: { color: Colors.white, fontSize: 13, fontWeight: '700' },
    categoriesList: { paddingRight: 10, paddingBottom: 4 },
    categoryItem: { alignItems: 'center', marginRight: 18 },
    categoryIconContainer: {
      width: 60,
      height: 60,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 7,
      borderWidth: 1,
      borderColor: theme.border,
    },
    categoryName: { fontSize: 11, fontWeight: '700', color: theme.textSecondary },
    noProviders: { alignItems: 'center', paddingVertical: 30 },
    noProvidersText: { fontSize: 13, color: theme.textMuted, marginTop: 8 },
  });

export default HomeScreen;
