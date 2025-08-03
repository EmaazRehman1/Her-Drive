import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { Search, MapPin, X, Car, Navigation, ArrowRight } from 'lucide-react-native';
import { RideOptionCard } from '@/components/passenger/RideOptionCard';
import { useRideBooking } from '@/hooks/useRideBooking';
import { useLocation } from '@/hooks/useLocation';
import { useRideMatching } from '@/hooks/useRideMatching';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '@/env';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import debounce from 'lodash.debounce';
import FareSlider from '@/components/passenger/FareSlider';

const { width, height } = Dimensions.get('window');

type Location = {
  latitude: number;
  longitude: number;
  address?: string;
};

type PlacePrediction = {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
};

const MemoizedRideOptionCard = React.memo(RideOptionCard);

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStep, setBookingStep] = useState(0);
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<Location | null>(null);
  const [placePredictions, setPlacePredictions] = useState<PlacePrediction[]>([]);
  const [isSelectingOnMap, setIsSelectingOnMap] = useState(false);
  const [mapSelectionType, setMapSelectionType] = useState<'start' | 'destination'>('destination');
  const [tempMapSelection, setTempMapSelection] = useState<Location | null>(null);
  const [mapRegion, setMapRegion] = useState<Region | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const [rideDetails, setRideDetails] = useState({
    distance: null as number | null,
    duration: null as number | null,
    baseFare: 0,
    fareMultiplier: 1,
  });

  const [isManualFareAdjustment, setIsManualFareAdjustment] = useState(false);
  const [manualFare, setManualFare] = useState(0);

  const mapRef = useRef<MapView>(null);
  const { selectedRideType, setSelectedRideType } = useRideBooking();
  const { location } = useLocation();
  const { nearbyDrivers } = useRideMatching();
  const bottomSheetHeight = useRef(new Animated.Value(0)).current;
  const searchBarOpacity = useRef(new Animated.Value(1)).current;
  const searchTimeoutRef = useRef<any | null>(null);
  const router = useRouter();

  // Calculate fare using useMemo to prevent unnecessary recalculations
const fare = useMemo(() => {
  if (manualFare > 0) return manualFare;
  if (!rideDetails.distance) return 0;

  let multiplier = rideDetails.fareMultiplier;
  switch (selectedRideType) {
    case 'standard':
      multiplier *= 1;
      break;
    case 'premium':
      multiplier *= 1;
      break;
    default:
      multiplier *= 1;
  }

  return Math.round(rideDetails.baseFare * multiplier);
}, [rideDetails.baseFare, rideDetails.fareMultiplier, selectedRideType, manualFare]);

  // Initialize map with user's location (only once)
  useEffect(() => {
    if (location && !mapRegion) {
      const initialRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      };
      setMapRegion(initialRegion);
      setStartLocation(prev => prev || {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: 'Current Location',
      });
      mapRef.current?.animateToRegion(initialRegion, 800);
    }
  }, [location, mapRegion]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      if (!query || query.length < 2) {
        setPlacePredictions([]);
        return;
      }

      setIsSearching(true);
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM&components=country:pk&types=establishment|geocode`
        );
        const data = await response.json();

        if (data.status === 'OK') {
          setPlacePredictions(data.predictions);
        } else {
          setPlacePredictions([]);
        }
      } catch (error) {
        console.error('Error fetching place predictions:', error);
        setPlacePredictions([]);
      } finally {
        setIsSearching(false);
      }
    }, 500),
    []
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSearch(text);
  };

  const getPlaceDetails = async (placeId: string) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM&fields=geometry,formatted_address,name`
      );
      const data = await response.json();

      if (data.status === 'OK') {
        return data.result;
      }
      return null;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  };

  const handleSelectLocation = async (place: PlacePrediction) => {
    setIsLoadingLocation(true);
    const placeDetails = await getPlaceDetails(place.place_id);

    if (!placeDetails) {
      setIsLoadingLocation(false);
      Alert.alert('Error', 'Could not get location details');
      return;
    }

    const location = {
      latitude: placeDetails.geometry.location.lat,
      longitude: placeDetails.geometry.location.lng,
      address: placeDetails.formatted_address || placeDetails.name,
    };

    if (mapSelectionType === 'start') {
      setStartLocation(location);
    } else {
      setDestinationLocation(location);
      setBookingStep(2);
      animateBottomSheet(height * 0.6);
    }

    mapRef.current?.animateToRegion(
      {
        ...location,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      },
      800
    );

    setSearchQuery('');
    setPlacePredictions([]);
    setIsLoadingLocation(false);
  };

  const handleMapPress = (e: any) => {
    if (!isSelectingOnMap) return;

    const { latitude, longitude } = e.nativeEvent.coordinate;
    setTempMapSelection({ latitude, longitude });
  };

  const confirmMapSelection = async () => {
    if (!tempMapSelection) return;

    setIsLoadingLocation(true);
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${tempMapSelection.latitude},${tempMapSelection.longitude}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM`
      );
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error('Could not get address for this location');
      }

      const address = data.results[0]?.formatted_address || 'Selected Location';

      const location = {
        ...tempMapSelection,
        address,
      };

      if (mapSelectionType === 'start') {
        setStartLocation(location);
      } else {
        setDestinationLocation(location);
        setBookingStep(2);
        animateBottomSheet(height * 0.6);
      }

      setIsSelectingOnMap(false);
      setTempMapSelection(null);

      mapRef.current?.animateToRegion(
        {
          ...location,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        800
      );
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      Alert.alert('Error', 'Could not get address for this location');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const startMapSelection = (type: 'start' | 'destination') => {
    setMapSelectionType(type);
    setIsSelectingOnMap(true);
    setPlacePredictions([]);
    setSearchQuery('');
    animateBottomSheet(200);

    const targetLocation = type === 'start' ? startLocation : destinationLocation;
    if (targetLocation) {
      mapRef.current?.animateToRegion({
        ...targetLocation,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }, 800);
    } else if (location) {
      mapRef.current?.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }, 800);
    }
  };

  const handleSearchFocus = useCallback(() => {
    setBookingStep(1);
    setMapSelectionType('destination');
    Animated.parallel([
      Animated.spring(bottomSheetHeight, {
        toValue: height * 0.75,
        useNativeDriver: false,
        tension: 80,
        friction: 12,
      }),
      Animated.timing(searchBarOpacity, {
        toValue: 0.3,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [bottomSheetHeight, searchBarOpacity]);

  const handleCancelBooking = useCallback(() => {
    setBookingStep(0);
    setSearchQuery('');
    setPlacePredictions([]);
    setIsSelectingOnMap(false);
    setTempMapSelection(null);
    setDestinationLocation(null);
    setSelectedRideType('standard');

    Animated.parallel([
      Animated.spring(bottomSheetHeight, {
        toValue: 0,
        useNativeDriver: false,
        tension: 80,
        friction: 12,
      }),
      Animated.timing(searchBarOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [bottomSheetHeight, searchBarOpacity]);

  const animateBottomSheet = useCallback((toValue: number) => {
    Animated.spring(bottomSheetHeight, {
      toValue,
      useNativeDriver: false,
      tension: 80,
      friction: 12,
    }).start();
  }, [bottomSheetHeight]);




  const handleConfirmRide = async () => {
    try {
      if (!startLocation || !destinationLocation) {
        Alert.alert('Error', 'Please set both pickup and destination locations');
        return;
      }

      const userString = await SecureStore.getItemAsync('user');
      if (!userString) {
        Alert.alert('Error', 'Please log in to book a ride');
        return;
      }

      const user = JSON.parse(userString);
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert('Error', 'Authentication token not found');
        return;
      }

      const rideData = {
        source: {
          coordinates: [startLocation.longitude, startLocation.latitude],
          address: startLocation.address || '',
        },
        destination: {
          coordinates: [destinationLocation.longitude, destinationLocation.latitude],
          address: destinationLocation.address || '',
        },
        rideType: selectedRideType,
        fare: fare,
        distance: rideDetails.distance,
        duration: rideDetails.duration,
      };

      const response = await fetch(`${BASE_URL}/ride`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(rideData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to book ride');
      }

      Alert.alert('Success', 'Ride booked successfully!', [
        {
          text: 'OK',
          onPress: () => {
            handleCancelBooking();
            router.push("/(passenger)/RideStatusScreen");
          }
        }
      ]);
    } catch (error: any) {
      console.error('Ride booking error:', error);
      Alert.alert('Error', error.message || 'Failed to book ride. Please try again.');
    }
  };

  const switchLocations = useCallback(() => {
    setStartLocation(destinationLocation);
    setDestinationLocation(startLocation);
  }, [startLocation, destinationLocation]);

  // Debounced directions callback
  const handleDirectionsReady = useCallback(
    debounce((result) => {
      const calculatedBaseFare = 50 + (result.distance * 20);
      setRideDetails(prev => ({
        ...prev,
        distance: result.distance,
        duration: result.duration,
        baseFare: calculatedBaseFare,
      }));

      mapRef.current?.fitToCoordinates(
        [startLocation, destinationLocation],
        {
          edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
          animated: true,
        }
      );
    }, 500),
    [startLocation, destinationLocation]
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {mapRegion && (
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={mapRegion}
          showsUserLocation
          showsMyLocationButton={false}
          onPress={handleMapPress}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          {nearbyDrivers.map((driver) => (
            <Marker
              key={driver.id}
              coordinate={driver.location}
              title={driver.name}
              description={`${driver.vehicle.model} - ${driver.vehicle.plate}`}
            >
              <View style={styles.driverMarker}>
                <Car size={16} color="#FFFFFF" />
              </View>
            </Marker>
          ))}

          {startLocation && (
            <Marker coordinate={startLocation} title="Pickup Location">
              <View style={styles.pickupMarker}>
                <View style={styles.markerInner} />
              </View>
            </Marker>
          )}

          {destinationLocation && (
            <Marker coordinate={destinationLocation} title="Destination">
              <View style={styles.destinationMarker}>
                <View style={styles.markerInner} />
              </View>
            </Marker>
          )}

          {isSelectingOnMap && tempMapSelection && (
            <Marker coordinate={tempMapSelection}>
              <View style={[
                styles.tempMarker,
                { backgroundColor: mapSelectionType === 'start' ? '#00A86B' : '#FF4D4D' }
              ]}>
                <View style={styles.markerInner} />
              </View>
            </Marker>
          )}

          {startLocation && destinationLocation && (
            <MapViewDirections
              origin={startLocation}
              destination={destinationLocation}
              apikey="AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM"
              strokeWidth={4}
              strokeColor="#007AFF"
              optimizeWaypoints={true}
              mode="DRIVING"
              onReady={handleDirectionsReady}
            />
          )}
        </MapView>
      )}

      {isSelectingOnMap && (
        <View style={styles.mapSelectionOverlay}>
          <View style={styles.mapInstructions}>
            <Text style={styles.mapInstructionsText}>
              Tap on the map to select your {mapSelectionType === 'start' ? 'pickup' : 'destination'} location
            </Text>
          </View>

          <View style={styles.mapSelectionActions}>
            {tempMapSelection && (
              <TouchableOpacity
                style={styles.confirmLocationButton}
                onPress={confirmMapSelection}
                disabled={isLoadingLocation}
              >
                {isLoadingLocation ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmLocationButtonText}>
                    Confirm {mapSelectionType === 'start' ? 'Pickup' : 'Destination'}
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.cancelMapButton}
              onPress={() => {
                setIsSelectingOnMap(false);
                setTempMapSelection(null);
                setBookingStep(1);
                animateBottomSheet(height * 0.75);
              }}
            >
              <Text style={styles.cancelMapButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <Animated.View style={[styles.header, { opacity: searchBarOpacity }]}>
          <TouchableOpacity
            style={styles.searchBarContainer}
            onPress={handleSearchFocus}
            activeOpacity={0.8}
          >
            <Search size={20} color="#666" />
            <Text style={styles.searchPlaceholder}>
              Where would you like to go?
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>

      <Animated.View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
        {bookingStep > 0 && (
          <View style={styles.bottomSheetHeader}>
            <Text style={styles.bottomSheetTitle}>
              {bookingStep === 1 ? 'Where to?' : 'Choose your ride'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleCancelBooking}
            >
              <X size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        {bookingStep === 1 && (
          <ScrollView style={styles.locationSelection} showsVerticalScrollIndicator={false}>
            <View style={styles.searchInputContainer}>
              <Search size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search for a destination"
                value={searchQuery}
                onChangeText={handleSearchChange}
                autoFocus={true}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
              />
              {isSearching && <ActivityIndicator size="small" color="#007AFF" />}
            </View>

            <View style={styles.locationRow}>
              <TouchableOpacity
                style={styles.locationItem}
                onPress={() => startMapSelection('start')}
              >
                <View style={styles.locationIcon}>
                  <View style={[styles.locationDot, { backgroundColor: '#00A86B' }]} />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>From</Text>
                  <Text style={styles.locationText} numberOfLines={1}>
                    {startLocation?.address || 'Current location'}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.switchButton}
                onPress={switchLocations}
              >
                <ArrowRight size={16} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.locationItem}
                onPress={() => startMapSelection('destination')}
              >
                <View style={styles.locationIcon}>
                  <View style={[styles.locationDot, { backgroundColor: '#FF4D4D' }]} />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>To</Text>
                  <Text style={styles.locationText} numberOfLines={1}>
                    {destinationLocation?.address || 'Choose destination'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {placePredictions.length > 0 && (
              <View style={styles.predictionsContainer}>
                <FlatList
                  data={placePredictions}
                  keyExtractor={(item) => item.place_id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.predictionItem}
                      onPress={() => handleSelectLocation(item)}
                      disabled={isLoadingLocation}
                    >
                      <MapPin size={18} color="#666" />
                      <View style={styles.predictionContent}>
                        <Text style={styles.predictionMainText}>
                          {item.structured_formatting.main_text}
                        </Text>
                        <Text style={styles.predictionSecondaryText}>
                          {item.structured_formatting.secondary_text}
                        </Text>
                      </View>
                      {isLoadingLocation && <ActivityIndicator size="small" />}
                    </TouchableOpacity>
                  )}
                  keyboardShouldPersistTaps="handled"
                />
              </View>
            )}

            {!searchQuery && placePredictions.length === 0 && (
              <View style={styles.quickActions}>
                <Text style={styles.quickActionsTitle}>Quick Actions</Text>
                <TouchableOpacity style={styles.quickActionItem}>
                  <Navigation size={18} color="#007AFF" />
                  <Text style={styles.quickActionText}>Set destination on map</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}

        {bookingStep === 2 && startLocation && destinationLocation && (
          <ScrollView style={styles.rideSelection} showsVerticalScrollIndicator={false}>
            <View style={styles.tripSummary}>
              <View style={styles.routeInfo}>
                <View style={styles.routePoints}>
                  <View style={[styles.routePoint, { backgroundColor: '#00A86B' }]} />
                  <View style={styles.routeLine} />
                  <View style={[styles.routePoint, { backgroundColor: '#FF4D4D' }]} />
                </View>
                <View style={styles.routeAddresses}>
                  <Text style={styles.routeFromText} numberOfLines={1}>
                    {startLocation.address}
                  </Text>
                  <Text style={styles.routeToText} numberOfLines={1}>
                    {destinationLocation.address}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.rideOptionsTitle}>Available rides</Text>

            <View style={styles.rideOptions}>
              <MemoizedRideOptionCard
                title="Standard"
                price={`Rs ${rideDetails.baseFare}`}
                icon={<Car size={24} color="#333" />}
                isSelected={selectedRideType === 'standard'}
                onSelect={() => {
                  setSelectedRideType('standard');
                }}
                arrivalTime={rideDetails.duration ? `${Math.round(rideDetails.duration / 60)} min` : 'Calculating...'}
              />
              <MemoizedRideOptionCard
                title="Premium"
                price={`Rs ${Math.round(rideDetails.baseFare * 1.5)}`}
                icon={<Car size={24} color="#333" />}
                isSelected={selectedRideType === 'premium'}
                onSelect={() => {
                  setSelectedRideType('premium');
                }}
                arrivalTime={rideDetails.duration ? `${Math.round(rideDetails.duration / 60) + 2} min` : 'Calculating...'}
              />
            </View>

{rideDetails.distance && (
  <View style={styles.fareAdjustmentContainer}>
    {isManualFareAdjustment ? (
      <FareSlider
        baseFare={fare}
        onConfirm={(confirmedPrice) => {
          setManualFare(confirmedPrice);
          setIsManualFareAdjustment(false);
        }}
        onPriceChange={(newPrice) => setManualFare(newPrice)}
      />
    ) : (
      <>
        <View style={styles.fareInfo}>
          <Text style={styles.fareInfoText}>
            Distance: {rideDetails.distance.toFixed(1)} km
          </Text>
          <Text style={styles.fareInfoText}>
            Base Fare: Rs {rideDetails.baseFare.toFixed(0)}
          </Text>
        </View>
        
        <View style={styles.farePreview}>
          <Text style={styles.farePreviewText}>Final Fare:</Text>
          <Text style={styles.farePreviewAmount}>Rs {fare}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.adjustFareButton}
          onPress={() => setIsManualFareAdjustment(true)}
        >
          <Text style={styles.adjustFareButtonText}>Adjust Fare</Text>
        </TouchableOpacity>
      </>
    )}
  </View>
)}

            <TouchableOpacity
              style={styles.bookRideButton}
              onPress={handleConfirmRide}
            >
              <Text style={styles.bookRideButtonText}>Book Ride</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </Animated.View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  map: {
    ...StyleSheet.absoluteFillObject,

  },
  markerInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,

  },
  mapInstructions: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  mapInstructionsText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  mapSelectionOverlay: {
    position: 'absolute',
    // top: 300,
    // left: 0,
    // right: 0,
    bottom: 200,
    // backgroundColor: 'rgba(0, 0, 0, 0)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0
  },
  tempMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmLocationButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
  },
  confirmLocationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',

  },
  cancelMapButton: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  cancelMapButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  mapSelectionActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '80%',
    marginTop: 20,
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },

  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationSelection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  locationItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  locationIcon: {
    marginRight: 12,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  locationContent: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  switchButton: {
    marginHorizontal: 12,
    padding: 8,
  },
  predictionsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    maxHeight: 300,
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  predictionContent: {
    flex: 1,
    marginLeft: 12,
  },
  predictionMainText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  predictionSecondaryText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  quickActions: {
    marginTop: 20,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  quickActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  quickActionText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 12,
    fontWeight: '500',
  },
  rideSelection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tripSummary: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routePoints: {
    alignItems: 'center',
    marginRight: 16,
  },
  routePoint: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  routeLine: {
    width: 2,
    height: 30,
    backgroundColor: '#DDD',
    marginVertical: 4,
  },
  routeAddresses: {
    flex: 1,
  },
  routeFromText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 12,
  },
  routeToText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  rideOptionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16
  },
  rideOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  bookRideButton: {
    backgroundColor: '#00A86B',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  bookRideButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  pickupMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  destinationMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  adjustFareButton: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#00A86B',
  paddingVertical: 12,
  borderRadius: 8,
  marginTop: 16,
  alignItems: 'center',
},
adjustFareButtonText: {
  color: '#00A86B',
  fontSize: 16,
  fontWeight: '600',
},


  searchIcon: {
    marginRight: 12,
  },
  searchInputPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#757575',
    fontWeight: '500',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginTop: 12,
  },


  locationButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  locationButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  locationButtonActive: {
    backgroundColor: '#00A86B',
    borderColor: '#00A86B',
  },
  locationButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginLeft: 8,
    flex: 1,
  },
  locationButtonTextActive: {
    color: '#FFFFFF',
  },
  placesList: {
    maxHeight: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  placeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  placeIcon: {
    marginRight: 12,
  },
  placeMainText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  placeSecondaryText: {
    fontSize: 14,
    color: '#757575',
    marginTop: 2,
  },
  recentPlacesContainer: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 12,
    paddingHorizontal: 8,
  },

  tripInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  routeVisualization: {
    alignItems: 'center',
    marginRight: 12,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00A86B',
  },

  locations: {
    flex: 1,
  },
  currentLocation: {
    fontSize: 14,
    color: '#212121',
    marginBottom: 12,
    fontWeight: '500',
  },
  destination: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  rideOptionsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 12,
  },
  rideOptionsContainer: {
    paddingBottom: 8,
    gap: 12,
  },
  confirmButton: {
    backgroundColor: '#00A86B',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  mapSelectionContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    width: width - 40,
    alignItems: 'center',
  },
  mapSelectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 8,
  },
  mapSelectionHint: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 16,
    textAlign: 'center',
  },
  confirmMapSelectionButton: {
    backgroundColor: '#00A86B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  confirmMapSelectionButtonDisabled: {
    backgroundColor: '#B0B0B0',
    opacity: 0.7,
  },
  confirmMapSelectionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelMapSelectionButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF4D4D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverMarker: {
    backgroundColor: '#00A86B',
    padding: 6,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 6,
  },
  crosshair: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -20,
    marginLeft: -20,
  },
  crosshairVertical: {
    position: 'absolute',
    width: 2,
    height: 40,
    backgroundColor: '#00A86B',
    left: 19,
  },
  crosshairHorizontal: {
    position: 'absolute',
    width: 40,
    height: 2,
    backgroundColor: '#00A86B',
    top: 19,
  },
  fareAdjustmentContainer: {
  backgroundColor: '#F8F8F8',
  borderRadius: 12,
  padding: 16,
  marginTop: 16,
},
fareAdjustmentTitle: {
  fontSize: 16,
  fontWeight: '600',
  color: '#333',
  marginBottom: 8,
},
fareInfo: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 12,
},
fareInfoText: {
  fontSize: 14,
  color: '#666',
},
slider: {
  width: '100%',
  height: 40,
},
farePreview: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: 16,
},
farePreviewText: {
  fontSize: 16,
  color: '#333',
  fontWeight: '500',
},
farePreviewAmount: {
  fontSize: 18,
  fontWeight: '700',
  color: '#00A86B',
},
});

const mapStyle = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#dadada' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#c9c9c9' }],
  },
];