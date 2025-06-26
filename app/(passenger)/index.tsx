import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { Search, MapPin, ChevronDown, X, Car, Clock } from 'lucide-react-native';
import { RideOptionCard } from '@/components/passenger/RideOptionCard';
import { useRideBooking } from '@/hooks/useRideBooking';
import { useLocation } from '@/hooks/useLocation';
import { useRideMatching } from '@/hooks/useRideMatching';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '@/env';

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

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStep, setBookingStep] = useState(0);
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<Location | null>(null);
  const [placePredictions, setPlacePredictions] = useState<PlacePrediction[]>([]);
  const [isSelectingOnMap, setIsSelectingOnMap] = useState(false);
  const [mapSelectionType, setMapSelectionType] = useState<'start' | 'destination'>('start');
  const [tempMapSelection, setTempMapSelection] = useState<Location | null>(null);
  
  const mapRef = useRef<MapView>(null);
  const { selectedRideType, setSelectedRideType } = useRideBooking();
  const { location } = useLocation();
  const { nearbyDrivers } = useRideMatching();
  const bottomSheetHeight = useRef(new Animated.Value(0)).current;
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const initialRegion = {
    latitude: location?.coords.latitude || 37.78825,
    longitude: location?.coords.longitude || -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  // Set current location as start location when available
  useEffect(() => {
    if (location && !startLocation) {
      setStartLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: 'Current Location'
      });
    }
  }, [location]);

  const handleSearchFocus = () => {
    setBookingStep(1);
    animateBottomSheet(300);
  };

  const fetchPlacePredictions = async (query: string) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM&components=country:np`
      );
      const data = await response.json();
      if (data.predictions) {
        setPlacePredictions(data.predictions);
      }
    } catch (error) {
      console.error('Error fetching place predictions:', error);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout
    if (text.length > 2) {
      searchTimeoutRef.current = setTimeout(() => {
        fetchPlacePredictions(text);
      }, 500);
    } else {
      setPlacePredictions([]);
    }
  };

  const getPlaceDetails = async (placeId: string) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM`
      );
      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  };

  const handleSelectLocation = async (place: PlacePrediction, isStart: boolean) => {
    const placeDetails = await getPlaceDetails(place.place_id);
    if (!placeDetails) return;

    const location = {
      latitude: placeDetails.geometry.location.lat,
      longitude: placeDetails.geometry.location.lng,
      address: placeDetails.formatted_address,
    };

    if (isStart) {
      setStartLocation(location);
    } else {
      setDestinationLocation(location);
      setBookingStep(2);
      animateBottomSheet(450);
    }

    // Center map on selected location
    mapRef.current?.animateToRegion({
      ...location,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });

    setSearchQuery('');
    setPlacePredictions([]);
  };

  const handleMapPress = (e: any) => {
    if (!isSelectingOnMap) return;
    
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setTempMapSelection({
      latitude,
      longitude,
    });
  };

  const confirmMapSelection = async () => {
    if (!tempMapSelection) return;
    
    try {
      // Reverse geocode to get address
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${tempMapSelection.latitude},${tempMapSelection.longitude}&key=AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM`
      );
      const data = await response.json();
      
      const address = data.results[0]?.formatted_address || 'Selected Location';
      
      const location = {
        ...tempMapSelection,
        address
      };
      
      if (mapSelectionType === 'start') {
        setStartLocation(location);
      } else {
        setDestinationLocation(location);
        setBookingStep(2);
        animateBottomSheet(450);
      }
      
      setIsSelectingOnMap(false);
      setTempMapSelection(null);
      
      // Center map on selected location
      mapRef.current?.animateToRegion({
        ...location,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      Alert.alert('Error', 'Could not get address for this location');
    }
  };

  const startMapSelection = (type: 'start' | 'destination') => {
    setMapSelectionType(type);
    setIsSelectingOnMap(true);
    setPlacePredictions([]);
    setSearchQuery('');
    animateBottomSheet(300);
  };

  const handleCancelBooking = () => {
    setBookingStep(0);
    setSearchQuery('');
    setPlacePredictions([]);
    setIsSelectingOnMap(false);
    animateBottomSheet(0);
  };

  const animateBottomSheet = (toValue: number) => {
    Animated.spring(bottomSheetHeight, {
      toValue,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

const handleConfirmRide = async () => {
  try {
    // Validate required fields
    if (!startLocation || !destinationLocation) {
      Alert.alert('Error', 'Please set both start and destination locations');
      return;
    }

    // Get user data
    const userString = await SecureStore.getItemAsync('user');
    if (!userString) {
      Alert.alert('Error', 'User not found. Please log in again.');
      return;
    }

    const user = JSON.parse(userString);
    const token = await SecureStore.getItemAsync('token');
    if (!token) {
      Alert.alert('Error', 'Authentication token not found');
      return;
    }

    // Prepare ride data according to your server schema
    const rideData = {
      source: {
        coordinates: [startLocation.longitude, startLocation.latitude],
        address: startLocation.address || ''
      },
      destination: {
        coordinates: [destinationLocation.longitude, destinationLocation.latitude],
        address: destinationLocation.address || ''
      },
      estimatedFare: '50' // You might want to calculate this dynamically
    };

    console.log('Sending ride data:', rideData); // For debugging

    const response = await fetch(`${BASE_URL}/ride`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(rideData),
    });

    // Handle response
    const contentType = response.headers.get('content-type');
    let responseData;

    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      const text = await response.text();
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = { message: text };
      }
    }

    if (!response.ok) {
      throw new Error(responseData.message || 'Failed to create ride request');
    }

    // Success case
    Alert.alert('Success', 'Ride request created successfully');
    setBookingStep(0);
    animateBottomSheet(0);
    
  } catch (error) {
    console.error('Ride creation error:', error);
    Alert.alert(
      'Error',
      error.message || 'An error occurred while creating the ride. Please try again.'
    );
  }
};


  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
        customMapStyle={mapStyle}
        onPress={handleMapPress}
      >
        {/* Nearby drivers */}
        {nearbyDrivers.map((driver) => (
          <Marker
            key={driver.id}
            coordinate={driver.location}
            title={driver.name}
            description={`${driver.vehicle.model} - ${driver.vehicle.plate}`}
          >
            <View style={styles.driverMarker}>
              <Car size={24} color="#FFFFFF" />
            </View>
          </Marker>
        ))}

        {/* Start location marker */}
        {startLocation && (
          <Marker coordinate={startLocation} title="Start Location">
            <View style={styles.customMarker}>
              <View style={[styles.markerDot, { backgroundColor: '#147EFB' }]} />
              <Text style={styles.markerText}>Start</Text>
            </View>
          </Marker>
        )}

        {/* Destination marker */}
        {destinationLocation && (
          <Marker coordinate={destinationLocation} title="Destination">
            <View style={styles.customMarker}>
              <View style={[styles.markerDot, { backgroundColor: '#FFCC00' }]} />
              <Text style={styles.markerText}>End</Text>
            </View>
          </Marker>
        )}

        {/* Temporary selection marker */}
        {isSelectingOnMap && tempMapSelection && (
          <Marker coordinate={tempMapSelection}>
            <View style={styles.customMarker}>
              <View style={[styles.markerDot, { 
                backgroundColor: mapSelectionType === 'start' ? '#147EFB' : '#FFCC00' 
              }]} />
              <Text style={styles.markerText}>
                {mapSelectionType === 'start' ? 'Start' : 'End'}
              </Text>
            </View>
          </Marker>
        )}

        {/* Route between locations */}
        {startLocation && destinationLocation && (
          <MapViewDirections
            origin={startLocation}
            destination={destinationLocation}
            apikey="AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM"
            strokeWidth={4}
            strokeColor="#147EFB"
            optimizeWaypoints={true}
            onReady={(result) => {
              // You can use the result for distance/duration calculations if needed
            }}
          />
        )}
      </MapView>

      {isSelectingOnMap && (
        <View style={styles.mapSelectionOverlay}>
          <View style={styles.mapSelectionContainer}>
            <Text style={styles.mapSelectionTitle}>
              Select {mapSelectionType === 'start' ? 'Pickup' : 'Drop-off'} Location
            </Text>
            <Text style={styles.mapSelectionHint}>
              Tap on the map to select location
            </Text>
            
            {tempMapSelection && (
              <TouchableOpacity 
                style={styles.confirmMapSelectionButton}
                onPress={confirmMapSelection}
              >
                <Text style={styles.confirmMapSelectionButtonText}>
                  Confirm Location
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={styles.cancelMapSelectionButton}
              onPress={() => {
                setIsSelectingOnMap(false);
                setTempMapSelection(null);
              }}
            >
              <X size={20} color="#212121" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.searchBarContainer}
            onPress={handleSearchFocus}
          >
            <Search size={20} color="#757575" style={styles.searchIcon} />
            <Text style={styles.searchInputPlaceholder}>Where to?</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <Animated.View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
        {bookingStep > 0 && (
          <View style={styles.bottomSheetHeader}>
            <Text style={styles.bottomSheetTitle}>
              {bookingStep === 1 ? 'Select destination' : 'Select ride'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleCancelBooking}
            >
              <X size={20} color="#212121" />
            </TouchableOpacity>
          </View>
        )}

        {bookingStep === 1 && (
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Search size={20} color="#757575" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search for a destination"
                value={searchQuery}
                onChangeText={handleSearchChange}
                autoFocus
              />
            </View>

            <View style={styles.locationButtons}>
              <TouchableOpacity 
                style={styles.locationButton}
                onPress={() => startMapSelection('start')}
              >
                <MapPin size={18} color="#147EFB" />
                <Text style={styles.locationButtonText}>
                  {startLocation?.address ? 'Change Pickup' : 'Set Pickup'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.locationButton}
                onPress={() => startMapSelection('destination')}
              >
                <MapPin size={18} color="#FFCC00" />
                <Text style={styles.locationButtonText}>Set Destination</Text>
              </TouchableOpacity>
            </View>

            {placePredictions.length > 0 ? (
              <FlatList
                data={placePredictions}
                keyExtractor={(item) => item.place_id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.placeItem}
                    onPress={() => handleSelectLocation(item, false)}
                  >
                    <MapPin size={20} color="#757575" style={styles.placeIcon} />
                    <View>
                      <Text style={styles.placeMainText}>
                        {item.structured_formatting.main_text}
                      </Text>
                      <Text style={styles.placeSecondaryText}>
                        {item.structured_formatting.secondary_text}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                style={styles.placesList}
              />
            ) : (
              <View style={styles.recentPlacesContainer}>
                <Text style={styles.sectionTitle}>Recent destinations</Text>
                {/* You would populate this with actual recent destinations */}
                <TouchableOpacity style={styles.placeItem}>
                  <MapPin size={20} color="#757575" style={styles.placeIcon} />
                  <View>
                    <Text style={styles.placeMainText}>Kathmandu Mall</Text>
                    <Text style={styles.placeSecondaryText}>New Road, Kathmandu</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.placeItem}>
                  <MapPin size={20} color="#757575" style={styles.placeIcon} />
                  <View>
                    <Text style={styles.placeMainText}>Tribhuvan Airport</Text>
                    <Text style={styles.placeSecondaryText}>Sinamangal, Kathmandu</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {bookingStep === 2 && startLocation && destinationLocation && (
          <View style={styles.rideSelection}>
            <View style={styles.tripInfo}>
              <View style={styles.routeVisualization}>
                <View style={styles.routeDot} />
                <View style={styles.routeLine} />
                <View style={[styles.routeDot, styles.routeDotDestination]} />
              </View>

              <View style={styles.locations}>
                <Text style={styles.currentLocation} numberOfLines={1}>
                  {startLocation.address || 'Start location'}
                </Text>
                <Text style={styles.destination} numberOfLines={1}>
                  {destinationLocation.address || 'Destination'}
                </Text>
              </View>
            </View>

            <Text style={styles.rideOptionsLabel}>Available rides</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.rideOptionsContainer}
            >
              <RideOptionCard
                title="Standard"
                price="Rs22.50"
                icon={<Car size={24} color="#212121" />}
                isSelected={selectedRideType === 'standard'}
                onSelect={() => setSelectedRideType('standard')}
                arrivalTime="3 min"
              />
              <RideOptionCard
                title="Premium"
                price="Rs32.80"
                icon={<Car size={24} color="#212121" />}
                isSelected={selectedRideType === 'premium'}
                onSelect={() => setSelectedRideType('premium')}
                arrivalTime="4 min"
              />
            </ScrollView>

            <TouchableOpacity 
              style={styles.confirmButton} 
              onPress={handleConfirmRide}
            >
              <Text style={styles.confirmButtonText}>Confirm Ride</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// Add these new styles to your existing StyleSheet
const styles = StyleSheet.create({
  // ... (keep all existing styles)
  
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 12,
  },
  placeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  placeIcon: {
    marginRight: 12,
  },
  placeMainText: {
    fontSize: 16,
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
  mapSelectionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 16,
    zIndex: 100,
  },
  mapSelectionContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  mapSelectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  mapSelectionHint: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 16,
  },
  confirmMapSelectionButton: {
    backgroundColor: '#147EFB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  confirimMapSelectionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelMapSelectionButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  header: {
    padding: 16,
    backgroundColor: 'transparent',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInputPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#757575',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  placesList: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  placeRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#212121',
  },
  locationButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 12,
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
    borderWidth: 2,
    borderColor: '#147EFB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  locationButtonActive: {
    backgroundColor: '#147EFB',
  },
  locationButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#147EFB',
    marginLeft: 8,
  },
  locationButtonTextActive: {
    color: '#FFFFFF',
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  quickActions: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  quickActionSubtitle: {
    fontSize: 14,
    color: '#757575',
    marginTop: 2,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 2,
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  destinationList: {
    marginTop: 8,
  },
  destinationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  destinationDetails: {
    marginLeft: 12,
    flex: 1,
  },
  destinationName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  destinationAddress: {
    fontSize: 14,
    color: '#757575',
    marginTop: 2,
  },
  rideSelection: {
    marginTop: 8,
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
    backgroundColor: '#147EFB',
  },
  routeLine: {
    width: 2,
    height: 30,
    backgroundColor: '#147EFB',
    marginVertical: 4,
  },
  routeDotDestination: {
    backgroundColor: '#FFCC00',
  },
  locations: {
    flex: 1,
  },
  currentLocation: {
    fontSize: 14,
    color: '#212121',
    marginBottom: 12,
  },
  destination: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  estimatedTimeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#147EFB',
    marginLeft: 4,
  },
  rideOptionsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 12,
  },
  rideOptionsContainer: {
    paddingBottom: 8,
  },
  confirmButton: {
    backgroundColor: '#147EFB',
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
  // Location Picker Styles
  locationPickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationPickerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    margin: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  locationPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  locationPickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  cancelButton: {
    padding: 4,
  },
  mapContainer: {
    position: 'relative',
    height: 300,
    width: width - 40,
  },
  pickerMap: {
    flex: 1,
  },
  crosshair: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -16,
    marginLeft: -16,
    zIndex: 1,
  },
  locationPickerActions: {
    padding: 16,
  },
  confirmLocationButton: {
    backgroundColor: '#147EFB',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmLocationButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  driverMarker: {
    backgroundColor: '#147EFB',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  waypointMarker: {
    backgroundColor: '#4CAF50',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  waypointText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  markerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
});

const mapStyle = [
  {
    elementType: 'geometry',
    stylers: [
      {
        color: '#f5f5f5',
      },
    ],
  },
  {
    elementType: 'labels.icon',
    stylers: [
      {
        visibility: 'off',
      },
    ],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#616161',
      },
    ],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [
      {
        color: '#f5f5f5',
      },
    ],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#bdbdbd',
      },
    ],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [
      {
        color: '#eeeeee',
      },
    ],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#757575',
      },
    ],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [
      {
        color: '#e5e5e5',
      },
    ],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#9e9e9e',
      },
    ],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [
      {
        color: '#ffffff',
      },
    ],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#757575',
      },
    ],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [
      {
        color: '#dadada',
      },
    ],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#616161',
      },
    ],
  },
  {
    featureType: 'road.local',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#9e9e9e',
      },
    ],
  },
  {
    featureType: 'transit.line',
    elementType: 'geometry',
    stylers: [
      {
        color: '#e5e5e5',
      },
    ],
  },
  {
    featureType: 'transit.station',
    elementType: 'geometry',
    stylers: [
      {
        color: '#eeeeee',
      },
    ],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [
      {
        color: '#c9c9c9',
      },
    ],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [
      {
        color: '#9e9e9e',
      },
    ],
  },
];
