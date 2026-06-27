import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import Colors from '../../constants/Colors';
import CustomButton from '../../components/CustomButton';
import Ionicons from '../../components/HumanIcon';
import { useTheme } from '../../hooks/useTheme';

const DEFAULT_REGION = {
  latitude: 24.8607,
  longitude: 67.0011,
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};

const formatAddress = (place) => {
  if (!place) return '';
  return [
    place.name,
    place.street,
    place.district,
    place.city,
    place.region,
    place.country,
  ]
    .filter(Boolean)
    .filter((part, index, list) => list.indexOf(part) === index)
    .join(', ');
};

const getAddressFromCoordinate = async (coordinate) => {
  try {
    const [place] = await Location.reverseGeocodeAsync(coordinate);
    return formatAddress(place);
  } catch (error) {
    return '';
  }
};

export const MapPickerScreen = ({ route, navigation }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const returnScreen = route.params?.returnScreen;
  const initialLocation = route.params?.location;

  const initialRegion = useMemo(() => {
    if (initialLocation?.latitude && initialLocation?.longitude) {
      return {
        latitude: initialLocation.latitude,
        longitude: initialLocation.longitude,
        latitudeDelta: 0.018,
        longitudeDelta: 0.018,
      };
    }
    return DEFAULT_REGION;
  }, [initialLocation]);

  const [region, setRegion] = useState(initialRegion);
  const [marker, setMarker] = useState({
    latitude: initialRegion.latitude,
    longitude: initialRegion.longitude,
  });
  const [address, setAddress] = useState(route.params?.address || '');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);

  const resolveAddress = async (coordinate) => {
    setResolvingAddress(true);
    const nextAddress = await getAddressFromCoordinate(coordinate);
    if (nextAddress) {
      setAddress(nextAddress);
    } else {
      setAddress(`${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)}`);
    }
    setResolvingAddress(false);
  };

  useEffect(() => {
    if (!route.params?.address) {
      resolveAddress(marker);
    }
  }, []);

  const useCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Permission', 'Please allow location access to use your current position.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coordinate = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setMarker(coordinate);
      setRegion({ ...coordinate, latitudeDelta: 0.018, longitudeDelta: 0.018 });
      await resolveAddress(coordinate);
    } catch (error) {
      Alert.alert('Location Error', 'Could not get your current location. Please pick it on the map.');
    } finally {
      setLoadingLocation(false);
    }
  };

  const pickCoordinate = async (coordinate) => {
    setMarker(coordinate);
    await resolveAddress(coordinate);
  };

  const confirmLocation = () => {
    if (!returnScreen) {
      navigation.goBack();
      return;
    }

    navigation.navigate({
      name: returnScreen,
      params: {
        ...(route.params?.returnParams || {}),
        selectedLocation: marker,
        selectedAddress: address,
      },
      merge: true,
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        onPress={(event) => pickCoordinate(event.nativeEvent.coordinate)}
      >
        <Marker
          coordinate={marker}
          draggable
          onDragEnd={(event) => pickCoordinate(event.nativeEvent.coordinate)}
          title="Service location"
          description={address || 'Selected location'}
        />
      </MapView>

      <Pressable style={styles.locateBtn} onPress={useCurrentLocation} disabled={loadingLocation}>
        {loadingLocation ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : (
          <Ionicons name="navigate-outline" size={22} color={Colors.primary} />
        )}
      </Pressable>

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Set Service Location</Text>
        <Text style={styles.address} numberOfLines={3}>
          {resolvingAddress ? 'Finding address...' : address || 'Tap on the map or drag the marker.'}
        </Text>
        <CustomButton title="Use This Location" onPress={confirmLocation} type="primary" />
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
    map: {
      ...StyleSheet.absoluteFillObject,
    },
    locateBtn: {
      position: 'absolute',
      top: 18,
      right: 18,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.card,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 4,
    },
    sheet: {
      position: 'absolute',
      left: 16,
      right: 16,
      bottom: 16,
      backgroundColor: theme.card,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 20,
      elevation: 8,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.border,
      alignSelf: 'center',
      marginBottom: 12,
    },
    title: {
      fontSize: 18,
      fontWeight: '900',
      color: theme.text,
      marginBottom: 8,
    },
    address: {
      fontSize: 13,
      lineHeight: 19,
      color: theme.textSecondary,
      marginBottom: 16,
    },
  });

export default MapPickerScreen;
