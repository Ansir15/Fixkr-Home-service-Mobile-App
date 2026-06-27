import React from 'react';
import { StyleSheet, Text, View, Image, Pressable } from 'react-native';
import Ionicons from './HumanIcon';
import Colors from '../constants/Colors';

const ProviderCard = ({ provider, onPress }) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={{ uri: provider.avatar }}
        style={styles.avatar}
        defaultSource={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200' }}
      />
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.name}>{provider.name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={Colors.warning} />
            <Text style={styles.rating}>{provider.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>({provider.reviewsCount})</Text>
          </View>
        </View>

        <Text style={styles.bio} numberOfLines={2}>{provider.bio}</Text>
        
        <View style={styles.footer}>
          <View style={styles.skillsContainer}>
            {provider.skills.map((skill, index) => (
              <View key={index} style={styles.skillBadge}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.rate}>
            <Text style={styles.rateAmount}>${provider.rate}</Text>/hr
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.95,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: Colors.gray100,
  },
  info: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.gray900,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gray800,
    marginLeft: 3,
  },
  reviews: {
    fontSize: 11,
    color: Colors.gray500,
    marginLeft: 2,
  },
  bio: {
    fontSize: 12,
    color: Colors.gray500,
    lineHeight: 16,
    marginVertical: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
  },
  skillBadge: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 4,
    marginBottom: 2,
  },
  skillText: {
    fontSize: 9,
    fontWeight: '600',
    color: Colors.gray600,
    textTransform: 'uppercase',
  },
  rate: {
    fontSize: 12,
    color: Colors.gray500,
    fontWeight: '500',
  },
  rateAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.secondary,
  },
});

export default ProviderCard;
