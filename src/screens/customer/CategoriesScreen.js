import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable } from 'react-native';
import Colors from '../../constants/Colors';
import { CATEGORIES, SERVICES } from '../../services/mockDb';
import ServiceCard from '../../components/ServiceCard';
import { useTheme } from '../../hooks/useTheme';

export const CategoriesScreen = ({ route, navigation }) => {
  const selectedCategoryId = route.params?.selectedCategoryId;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [filteredServices, setFilteredServices] = useState([]);

  useEffect(() => {
    if (selectedCategoryId) {
      setActiveCategory(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    const services = SERVICES.filter(s => s.category === activeCategory);
    setFilteredServices(services);
  }, [activeCategory]);

  const renderCategoryTab = ({ item }) => {
    const isActive = item.id === activeCategory;
    return (
      <Pressable
        style={[
          styles.tabItem,
          isActive && [styles.tabActive, { borderColor: item.color, backgroundColor: item.color + '15' }],
        ]}
        onPress={() => setActiveCategory(item.id)}
      >
        <Text style={[styles.tabText, isActive && { color: item.color, fontWeight: '700' }]}>
          {item.name}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsWrapper}>
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategoryTab}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        />
      </View>

      <FlatList
        data={filteredServices}
        renderItem={({ item }) => (
          <ServiceCard
            service={item}
            categoryName={CATEGORIES.find(c => c.id === item.category)?.name}
            onPress={() => navigation.navigate('QuickBook', { serviceId: item.id })}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.servicesList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No services available in this category.</Text>
          </View>
        }
      />
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    tabsWrapper: {
      backgroundColor: theme.card,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    tabsContainer: {
      paddingHorizontal: 16,
    },
    tabItem: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      marginRight: 10,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.inputBg,
    },
    tabActive: {
      borderWidth: 1.5,
    },
    tabText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    servicesList: {
      padding: 16,
    },
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 40,
    },
    emptyText: {
      color: theme.textMuted,
      fontSize: 14,
    },
  });

export default CategoriesScreen;
