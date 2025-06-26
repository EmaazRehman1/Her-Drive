import { useState, useRef } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import {
  Search,
  MapPin,
  Navigation,
  ChevronDown,
  X,
  Car,
  Truck,
  Clock,
  Crosshair,
  Target,
} from 'lucide-react-native';
import { useRideBooking } from '@/hooks/useRideBooking';
import { useLocation } from '@/hooks/useLocation';
import { useRideMatching } from '@/hooks/useRideMatching';
import { RideOptionCard } from '@/components/passenger/RideOptionCard';
import { RideBottomSheet } from '@/components/passenger/RideBottomSheet';
import { decode } from '@mapbox/polyline'; // Add this package
import { BASE_URL } from '@/env';
import * as SecureStore from 'expo-secure-store';
// import { getDirections } from '@/hooks/useDirection';

const { width, height }: any = Dimensions.get('window');

// Location Picker Component
const LocationPicker = ({
  isVisible,
  onConfirm,
  onCancel,
  title = 'Set Location',
  mapRef,
}) => {
  const [centerCoordinate, setCenterCoordinate] = useState<any>(null);

  const handleRegionChange = (region) => {
    setCenterCoordinate({
      latitude: region.latitude,
      longitude: region.longitude,
    });
  };

  const handleConfirmLocation = () => {
    if (centerCoordinate) {
      onConfirm(centerCoordinate);
    }
  };

  if (!isVisible) return null;

  return (
    <View style={styles.locationPickerOverlay}>
      <View style={styles.locationPickerContainer}>
        <View style={styles.locationPickerHeader}>
          <Text style={styles.locationPickerTitle}>{title}</Text>
          <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
            <X size={24} color="#212121" />
          </TouchableOpacity>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            style={styles.pickerMap}
            provider={PROVIDER_GOOGLE}
            onRegionChangeComplete={handleRegionChange}
            showsUserLocation
          />
          <View style={styles.crosshair}>
            <Crosshair size={32} color="#147EFB" />
          </View>
        </View>

        <View style={styles.locationPickerActions}>
          <TouchableOpacity
            style={styles.confirmLocationButton}
            onPress={handleConfirmLocation}
          >
            <Text style={styles.confirmLocationButtonText}>
              Confirm Location
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const getDirections = async (start: any, end: any) => {
  try {
    const apiKey = 'AIzaSyAsD7u9m3jMRoF3bj7DCB7owupw5RKQ69g';
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${start.latitude},${start.longitude}&destination=${end.latitude},${end.longitude}&key=${apiKey}&mode=driving`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.routes.length > 0) {
      const points = data.routes[0].overview_polyline.points;
      const legs = data.routes[0].legs[0];
      return {
        polylinePoints: points,
        distance: legs.distance,
        duration: legs.duration,
        steps: legs.steps,
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching directions:', error);
    return null;
  }
};

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [destination, setDestination] = useState('');
  const [startLocation, setStartLocation] = useState(null);
  const [destinationLocation, setDestinationLocation] = useState(null);
  const [bookingStep, setBookingStep] = useState(0);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [locationPickerMode, setLocationPickerMode] = useState('start'); // 'start' or 'destination'
  const [user, setUser] = useState(null);
  const mapRef = useRef(null);
  const { estimateFare, selectedRideType, setSelectedRideType } =
    useRideBooking();
  const { location } = useLocation();
  const { nearbyDrivers } = useRideMatching();
  const bottomSheetHeight = useRef(new Animated.Value(0)).current;

  const handleSearchFocus = () => {
    setBookingStep(1);
    animateBottomSheet(300);
  };

  const handleSelectDestination = (place) => {
    setDestination(place);
    setBookingStep(2);
    animateBottomSheet(450);
  };

  const [routeDetails, setRouteDetails] = useState(null);
  const [waypoints, setWaypoints] = useState([]);

  // Update your handleLocationConfirm function
  const handleLocationConfirm = async (coordinate) => {
    if (locationPickerMode === 'start') {
      setStartLocation(coordinate);
    } else {
      setDestinationLocation(coordinate);
      setDestination('Selected Location');
    }
    setShowLocationPicker(false);

    // Fetch directions if both locations are set
    if (startLocation && coordinate) {
      const origin =
        locationPickerMode === 'start' ? coordinate : startLocation;
      const destination =
        locationPickerMode === 'destination' ? coordinate : destinationLocation;

      const directions = await getDirections(origin, destination);
      if (directions) {
        // Decode polyline points to coordinates
        const decodedPoints = decode(directions.polylinePoints).map(
          (point) => ({
            latitude: point[0],
            longitude: point[1],
          })
        );

        setRouteDetails({
          coordinates: decodedPoints,
          distance: directions.distance,
          duration: directions.duration,
        });

        // Extract waypoints from steps
        const wp = directions.steps.map((step) => ({
          location: step.start_location,
          instruction: step.html_instructions.replace(/<[^>]*>?/gm, ''),
        }));
        setWaypoints(wp);
      }

      setBookingStep(2);
      animateBottomSheet(450);
    }
  };

  const handleCancelBooking = () => {
    setBookingStep(0);
    setDestination('');
    setSearchQuery('');
    setStartLocation(null);
    setDestinationLocation(null);
    animateBottomSheet(0);
  };

  const handleSetStartLocation = () => {
    setLocationPickerMode('start');
    setShowLocationPicker(true);
  };

  const handleSetDestinationLocation = () => {
    setLocationPickerMode('destination');
    setShowLocationPicker(true);
  };

  // const handleLocationConfirm = (coordinate) => {
  //   if (locationPickerMode === 'start') {
  //     setStartLocation(coordinate);
  //   } else {
  //     setDestinationLocation(coordinate);
  //     setDestination('Selected Location');
  //   }
  //   setShowLocationPicker(false);

  //   // If both locations are set, move to ride selection
  //   if (
  //     (locationPickerMode === 'start' && destinationLocation) ||
  //     (locationPickerMode === 'destination' && startLocation)
  //   ) {
  //     setBookingStep(2);
  //     animateBottomSheet(450);
  //   }
  // };

  const handleLocationCancel = () => {
    setShowLocationPicker(false);
  };

  const animateBottomSheet = (toValue) => {
    Animated.spring(bottomSheetHeight, {
      toValue,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  const initialRegion = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }
    : {
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };

  // Create route coordinates for the polyline
  const routeCoordinates = [];
  if (startLocation && destinationLocation) {
    routeCoordinates.push(startLocation, destinationLocation);
  }

  const handleConfirmRide = async () => {
    const user=JSON.parse(await SecureStore.getItemAsync('user') || '{}');
    console.log('User Data:', user._id);
  try {
    if (!startLocation || !destinationLocation) {
      Alert.alert('Error', 'Please set both start and destination locations');
      return;
    }
    if(!user._id){

      Alert.alert('Error', 'User not found. Please log in again.');
      return;
    }

    const rideData = {
      passengerId:user._id,
      source: {
        coordinates: [startLocation.longitude, startLocation.latitude],
        address: 'test1' 
      },
      destination: {
        coordinates: [destinationLocation.longitude, destinationLocation.latitude],
        address: 'test2' 
      },
      estimatedFare: '50' ,
    };
    console.log('Ride Data:', rideData);

    const token = await SecureStore.getItemAsync('token');
    console.log('Token:', token);
    const response = await fetch(`${BASE_URL}/ride`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'token': `Bearer ${token}` 
      },
      body: JSON.stringify(rideData)
    });
    console.log('Create Ride Response Status:', response);

    const data = await response.json();
    console.log('Create Ride Response:', data);

    if (response.ok) {
      Alert.alert('Success', 'Ride request created successfully');
    } else {
      Alert.alert('Error', data.message || 'Failed to create ride request');
    }
  } catch (error) {
    console.error('Error creating ride:', error);
    Alert.alert('Error', 'An error occurred while creating the ride');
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
        customMapStyle={mapStyle} // Add custom styling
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
              <View
                style={[styles.markerDot, { backgroundColor: '#147EFB' }]}
              />
              <Text style={styles.markerText}>Start</Text>
            </View>
          </Marker>
        )}

        {/* Destination marker */}
        {destinationLocation && (
          <Marker coordinate={destinationLocation} title="Destination">
            <View style={styles.customMarker}>
              <View
                style={[styles.markerDot, { backgroundColor: '#FFCC00' }]}
              />
              <Text style={styles.markerText}>End</Text>
            </View>
          </Marker>
        )}

        {/* Waypoint markers */}
        {waypoints.map((waypoint, index) => (
          <Marker
            key={`waypoint-${index}`}
            coordinate={{
              latitude: waypoint.location.lat,
              longitude: waypoint.location.lng,
            }}
            title={`Step ${index + 1}`}
            description={waypoint.instruction}
          >
            <View style={styles.waypointMarker}>
              <Text style={styles.waypointText}>{index + 1}</Text>
            </View>
          </Marker>
        ))}

        {/* Route line */}
        {routeDetails?.coordinates && (
          <Polyline
            coordinates={routeDetails.coordinates}
            strokeColor="#147EFB"
            strokeWidth={4}
          />
        )}
      </MapView>

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.header}>
          <View style={styles.searchBarContainer}>
            <Search size={20} color="#757575" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Where to?"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={handleSearchFocus}
            />
          </View>
        </View>

        {/* Location setting buttons */}
        <View style={styles.locationButtons}>
          <TouchableOpacity
            style={[
              styles.locationButton,
              startLocation && styles.locationButtonActive,
            ]}
            onPress={handleSetStartLocation}
          >
            <Target size={20} color={startLocation ? '#FFFFFF' : '#147EFB'} />
            <Text
              style={[
                styles.locationButtonText,
                startLocation && styles.locationButtonTextActive,
              ]}
            >
              {startLocation ? 'Start Set' : 'Set Start'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.locationButton,
              destinationLocation && styles.locationButtonActive,
            ]}
            onPress={handleSetDestinationLocation}
          >
            <MapPin
              size={20}
              color={destinationLocation ? '#FFFFFF' : '#147EFB'}
            />
            <Text
              style={[
                styles.locationButtonText,
                destinationLocation && styles.locationButtonTextActive,
              ]}
            >
              {destinationLocation ? 'Destination Set' : 'Set Destination'}
            </Text>
          </TouchableOpacity>
        </View>

        {bookingStep === 0 && (
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => handleSelectDestination('Work')}
            >
              <View style={styles.quickActionIcon}>
                <MapPin size={18} color="#147EFB" />
              </View>
              <View>
                <Text style={styles.quickActionTitle}>Work</Text>
                <Text style={styles.quickActionSubtitle}>123 Business St</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => handleSelectDestination('Home')}
            >
              <View style={styles.quickActionIcon}>
                <MapPin size={18} color="#147EFB" />
              </View>
              <View>
                <Text style={styles.quickActionTitle}>Home</Text>
                <Text style={styles.quickActionSubtitle}>
                  456 Residential Ave
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionItem}>
              <View style={styles.quickActionIcon}>
                <Clock size={18} color="#147EFB" />
              </View>
              <View>
                <Text style={styles.quickActionTitle}>Recent</Text>
                <Text style={styles.quickActionSubtitle}>
                  Airport - Terminal 3
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      <Animated.View
        style={[styles.bottomSheet, { height: bottomSheetHeight }]}
      >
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
          <ScrollView style={styles.destinationList}>
            <TouchableOpacity
              style={styles.destinationItem}
              onPress={() => handleSelectDestination('San Francisco Airport')}
            >
              <MapPin size={20} color="#9E9E9E" />
              <View style={styles.destinationDetails}>
                <Text style={styles.destinationName}>
                  San Francisco Airport
                </Text>
                <Text style={styles.destinationAddress}>
                  780 S Airport Blvd, San Francisco
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.destinationItem}
              onPress={() => handleSelectDestination('Golden Gate Bridge')}
            >
              <MapPin size={20} color="#9E9E9E" />
              <View style={styles.destinationDetails}>
                <Text style={styles.destinationName}>Golden Gate Bridge</Text>
                <Text style={styles.destinationAddress}>
                  Golden Gate Bridge, San Francisco
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.destinationItem}
              onPress={() => handleSelectDestination("Fisherman's Wharf")}
            >
              <MapPin size={20} color="#9E9E9E" />
              <View style={styles.destinationDetails}>
                <Text style={styles.destinationName}>Fisherman's Wharf</Text>
                <Text style={styles.destinationAddress}>
                  Beach Street & The Embarcadero
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        )}

        {bookingStep === 2 && (
          <View style={styles.rideSelection}>
            <View style={styles.tripInfo}>
              <View style={styles.routeVisualization}>
                <View style={styles.routeDot} />
                <View style={styles.routeLine} />
                <View style={[styles.routeDot, styles.routeDotDestination]} />
              </View>

              <View style={styles.locations}>
                <Text style={styles.currentLocation}>
                  {startLocation
                    ? 'Selected Start Location'
                    : 'Current Location'}
                </Text>
                <Text style={styles.destination}>{destination}</Text>
              </View>

              <View style={styles.estimatedTime}>
                <Clock size={16} color="#147EFB" />
                <Text style={styles.estimatedTimeText}>18 min</Text>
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
                price="$22.50"
                icon={<Car size={24} color="#212121" />}
                isSelected={selectedRideType === 'standard'}
                onSelect={() => setSelectedRideType('standard')}
                arrivalTime="3 min"
              />
              <RideOptionCard
                title="Premium"
                price="$32.80"
                icon={<Car size={24} color="#212121" />}
                isSelected={selectedRideType === 'premium'}
                onSelect={() => setSelectedRideType('premium')}
                arrivalTime="4 min"
              />
              <RideOptionCard
                title="XL"
                price="$42.30"
                icon={<Truck size={24} color="#212121" />}
                isSelected={selectedRideType === 'xl'}
                onSelect={() => setSelectedRideType('xl')}
                arrivalTime="7 min"
              />
            </ScrollView>

            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmRide}>
              <Text style={styles.confirmButtonText}>Confirm Ride</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* Location Picker Modal */}
      <LocationPicker
        isVisible={showLocationPicker}
        onConfirm={handleLocationConfirm}
        onCancel={handleLocationCancel}
        title={
          locationPickerMode === 'start'
            ? 'Set Start Location'
            : 'Set Destination'
        }
        mapRef={mapRef}
      />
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
