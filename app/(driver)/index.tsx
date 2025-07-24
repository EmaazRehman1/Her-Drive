import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Animated,
  Alert,
  Image,
  ActivityIndicator,
  Platform,
  Linking,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, Polyline } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import {
  Navigation,
  Clock,
  DollarSign,
  MapPin,
  X,
  Check,
  Phone,
  MessageSquare,
  ChevronRight,
  User,
  Car,
  Flag,
  CheckCircle,
} from 'lucide-react-native';
import { RideRequest } from '@/components/driver/RideRequest';
import * as Location from 'expo-location';
import { BASE_URL } from '@/env';
import * as SecureStore from 'expo-secure-store';
import { FlatList } from 'react-native';

interface Ride {
  _id: string;
  passengerId: {
    _id: string;
    username: string;
    rating: number;
    isGirl: boolean;
    phone?: string;
    photo?: string;
  };
  driverId?: {
    _id: string;
    name: string;
    rating: number;
    phone?: string;
    carModel?: string;
  };
  source: {
    coordinates: [number, number];
    address: string;
  };
  destination: {
    coordinates: [number, number];
    address: string;
  };
  fare: number;
  estimatedDistance: string;
  estimatedDuration: string;
  status: 'pending' | 'accepted' | 'driver_arrived' | 'started' | 'completed' | 'cancelled';
  createdAt: string;
  acceptedAt?: string;
  arrivedAt?: string;
  timeStarted?: string;
  timeEnded?: string;
}

export default function DriverHomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [showRideRequest, setShowRideRequest] = useState(false);
  const [activeRide, setActiveRide] = useState<Ride | any>(null);
  const bottomSheetHeight = useRef(new Animated.Value(0)).current;
  const requestTimerAnim = useRef(new Animated.Value(1)).current;
  const mapRef = useRef<MapView>(null);
  const [availableRides, setAvailableRides] = useState<Ride[]>([]);
  const [isFetchingRides, setIsFetchingRides] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const GOOGLE_MAPS_APIKEY = "AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM";

  const requestCallPermission = async (): Promise<boolean> => {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
      {
        title: 'Phone Call Permission',
        message: 'This app needs access to make phone calls',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn(err);
    return false;
  }
};

// Helper function to open URLs with error handling
const openURL = async (url: string, errorMessage: string): Promise<void> => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', errorMessage);
    }
  } catch (error) {
    Alert.alert('Error', errorMessage);
    console.error(error);
  }
};

// Make phone call function with phone number parameter
const makePhoneCall = async (phoneNumber: string): Promise<void> => {
  // Validate phone number
  if (!phoneNumber || !/^[+\d][\d\s-]+$/.test(phoneNumber)) {
    Alert.alert('Invalid Number', 'Please enter a valid phone number');
    return;
  }

  if (Platform.OS === 'android') {
    const hasPermission = await requestCallPermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Cannot make phone calls without permission');
      return;
    }
  }

  const telUrl = `tel:${phoneNumber.replace(/[\s-]/g, '')}`;
  await openURL(telUrl, 'Could not open phone app');
};

// Open WhatsApp function with phone number and optional message parameters
const openWhatsApp = async (
  phoneNumber: string, 
  message: string = 'Hello, I need assistance'
): Promise<void> => {
  // Validate phone number
  if (!phoneNumber || !/^[+\d][\d\s-]+$/.test(phoneNumber)) {
    Alert.alert('Invalid Number', 'Please enter a valid phone number');
    return;
  }

  // Format phone number (remove all non-digit characters except leading +)
  const formattedPhone = phoneNumber.replace(/[^\d+]/g, '');

  let url;
  if (Platform.OS === 'ios') {
    try {
      // First try native WhatsApp app
      const whatsappUrl = `whatsapp://send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`;
      const supported = await Linking.canOpenURL(whatsappUrl);
      
      if (supported) {
        await Linking.openURL(whatsappUrl);
        return;
      }
    } catch (error) {
      console.log('Native WhatsApp app not available');
    }
  }
  
  // Fallback to web version
  url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  await openURL(url, 'WhatsApp is not installed');
};


  // Get current location when component mounts
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required to use this app');
        setLocationPermissionDenied(true);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      // Watch for location updates
      const locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 100, // Update every 100 meters
        },
        (newLocation) => {
          setCurrentLocation({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
          });
        }
      );

      return () => {
        if (locationSubscription) {
          locationSubscription.remove();
        }
      };
    })();
  }, []);

  // Handle online/offline status and ride fetching
  useEffect(() => {
    let intervalId: NodeJS.Timeout | any;

    if (isOnline && currentLocation) {
      // Fetch immediately
      fetchAvailableRides();
      // Then every 10 seconds
      intervalId = setInterval(fetchAvailableRides, 10000);
    } else {
      setAvailableRides([]);
      setShowRideRequest(false);
      animateBottomSheet(0);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOnline, currentLocation]);

  // Check for active ride when component mounts
  useEffect(() => {
    const checkActiveRide = async () => {
      try {
        const token = await SecureStore.getItemAsync('token');
        const response = await fetch(`${BASE_URL}/ride/active`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // console.log('Checking active ride:', response);

        if (response.ok) {
          const data = await response.json();
        console.log('active ride:', data);

          
          if (data) {
            setActiveRide(data);
            animateBottomSheet(300);
            setIsOnline(true);
          }
        }
      } catch (error) {
        console.error('Error checking active ride:', error);
      }
    };

    checkActiveRide();
  }, []);


  useEffect(() => {
  const checkActiveRide = async () => {
    try {
      const ongoingRideData = await fetchOngoingRide();
      if (ongoingRideData?.hasActiveRide && ongoingRideData.ride) {
        setActiveRide(ongoingRideData.ride);
        animateBottomSheet(300);
        setIsOnline(true);

        if (ongoingRideData.ride.status === 'started') {
        }
      }
    } catch (error) {
      console.error('Error checking active ride:', error);
    }
  };

  checkActiveRide();
}, []);

  const animateBottomSheet = (toValue: number) => {
    Animated.spring(bottomSheetHeight, {
      toValue,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  const startRequestTimer = () => {
    Animated.timing(requestTimerAnim, {
      toValue: 0,
      duration: 15000,
      useNativeDriver: false,

    }).start(() => {
      if (showRideRequest && !activeRide) {
        setShowRideRequest(false);
        animateBottomSheet(0);
        resetRequestTimer();
      }
    });
  };

  const resetRequestTimer = () => {
    requestTimerAnim.setValue(1);
  };

  const handleToggleOnline = () => {
    if (locationPermissionDenied) {
      Alert.alert(
        'Location Required',
        'You need to enable location services to go online',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Open Settings',
            onPress: () => Location.requestForegroundPermissionsAsync(),
          },
        ]
      );
      return;
    }
    setIsOnline(!isOnline);
  };

  const fetchOngoingRide = async () => {
  try {
    const token = await SecureStore.getItemAsync('token');
    console.log('Fetching ongoing ride with token:', token);
    const response = await fetch(`${BASE_URL}/ride/driver/ongoing`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log('Fetching ongoing ride:', response);

    if (!response.ok) {
      throw new Error('Failed to fetch ongoing ride');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching ongoing ride:', error);
    return null;
  }
};

  const handleAcceptRide = async (ride: Ride) => {
    try {
      setIsUpdatingStatus(true);
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(`${BASE_URL}/ride/${ride._id}/accept`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to accept ride');
      }

      const updatedRide = await response.json();
      setActiveRide(updatedRide);
      setShowRideRequest(false);
      animateBottomSheet(300);
      resetRequestTimer();
    } catch (error:any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeclineRide = () => {
    setShowRideRequest(false);
    animateBottomSheet(0);
    resetRequestTimer();
  };

  const handleArriveAtPickup = async () => {
    if (!activeRide) return;
    
    try {
      setIsUpdatingStatus(true);
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(`${BASE_URL}/ride/${activeRide._id}/arrived`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update ride status');
      }

      const updatedRide = await response.json();
      setActiveRide(updatedRide);
    } catch (error:any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStartRide = async () => {
    if (!activeRide) return;
    
    try {
      setIsUpdatingStatus(true);
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(`${BASE_URL}/ride/${activeRide._id}/start`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to start ride');
      }

      const updatedRide = await response.json();
      setActiveRide(updatedRide);
    } catch (error:any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCompleteRide = async () => {
    if (!activeRide) return;
    
    try {
      setIsUpdatingStatus(true);
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(`${BASE_URL}/ride/${activeRide._id}/complete`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          actualFare: activeRide.fare // In a real app, you might calculate or adjust this
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to complete ride');
      }

      const updatedRide = await response.json();
      setActiveRide(updatedRide);
      
      // After a delay, reset the ride
      setTimeout(() => {
        setActiveRide(null);
        animateBottomSheet(0);
      }, 3000);
    } catch (error:any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const fetchAvailableRides = async () => {
    if (!isOnline || !currentLocation || activeRide) return;

    setIsFetchingRides(true);
    try {
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(
        `${BASE_URL}/ride/available?latitude=${currentLocation.latitude}&longitude=${currentLocation.longitude}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch rides');

      const data = await response.json();
      setAvailableRides(data);

      if (data.length > 0 && !activeRide && !showRideRequest) {
        setShowRideRequest(true);
        animateBottomSheet(400);
        startRequestTimer();
      }
    } catch (error) {
      console.error('Error fetching rides:', error);
    } finally {
      setIsFetchingRides(false);
    }
  };

  const renderRideItem = ({ item }: { item: Ride }) => (
    <View style={styles.rideItemContainer}>
      <RideRequest
        request={{
          passengerName: item.passengerId.username,
          passengerRating: item.passengerId.rating,
          pickupLocation: item.source.address,
          dropoffLocation: item.destination.address,
          estimatedDistance: item.estimatedDistance,
          estimatedDuration: item.estimatedDuration,
          fare: item.fare,
          passengerPhoto: item.passengerId.photo || '',
        }}
      />
      <View style={styles.rideItemActions}>
        <TouchableOpacity
          style={styles.declineButton}
          onPress={handleDeclineRide}
        >
          <X size={24} color="#FF3B30" />
          <Text style={styles.declineButtonText}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAcceptRide(item)}
          disabled={isUpdatingStatus}
        >
          {isUpdatingStatus ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Check size={24} color="#FFFFFF" />
              <Text style={styles.acceptButtonText}>Accept</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderActiveRide = () => {
    if (!activeRide) return null;

    const pickupCoords = {
      latitude: activeRide.source.coordinates[1],
      longitude: activeRide.source.coordinates[0],
    };

    const destinationCoords = {
      latitude: activeRide.destination.coordinates[1],
      longitude: activeRide.destination.coordinates[0],
    };

    return (
      <View style={styles.activeRideContainer}>
        <View style={styles.rideHeader}>
          <View style={styles.passengerInfo}>
            {activeRide.passengerId.photo ? (
              <Image
                source={{ uri: activeRide.passengerId.photo }}
                style={styles.passengerPhoto}
              />
            ) : (
              <View style={styles.passengerPhotoPlaceholder}>
                <User size={24} color="#FFFFFF" />
              </View>
            )}
            <View>
              <Text style={styles.passengerName}>{activeRide.passengerId.username}</Text>
              <Text style={styles.rideStatus}>
                {activeRide.status === 'accepted' && 'On the way to pickup'}
                {activeRide.status === 'driver_arrived' && 'Arrived at pickup'}
                {activeRide.status === 'started' && 'Trip in progress'}
                {activeRide.status === 'completed' && 'Trip completed'}
              </Text>
            </View>
          </View>
          
          <View style={styles.contactButtons}>
<TouchableOpacity 
  style={styles.contactButton} 
  onPress={() => makePhoneCall(activeRide.passengerId.phone)}
>
  <Phone size={20} color="#34C759" />
</TouchableOpacity>

<TouchableOpacity 
  style={styles.contactButton} 
  onPress={() => openWhatsApp(activeRide.passengerId.phone, 'Hello from HerDrive!')}
>
  <MessageSquare size={20} color="#34C759" />
</TouchableOpacity>
          </View>
        </View>

        <View style={styles.rideDetails}>
          <View style={styles.rideDetailRow}>
            <MapPin size={16} color="#666" />
            <Text style={styles.rideDetailText}>{activeRide.source.address}</Text>
          </View>
          <View style={styles.rideDetailRow}>
            <Flag size={16} color="#666" />
            <Text style={styles.rideDetailText}>{activeRide.destination.address}</Text>
          </View>
          <View style={styles.rideDetailRow}>
            <DollarSign size={16} color="#666" />
            <Text style={styles.rideDetailText}>${activeRide.fare?activeRide.fare:activeRide.estimatedFare}</Text>
          </View>
        </View>

        {activeRide.status === 'accepted' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleArriveAtPickup}
            disabled={isUpdatingStatus}
          >
            {isUpdatingStatus ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.actionButtonText}>I've Arrived</Text>
            )}
          </TouchableOpacity>
        )}

        {activeRide.status === 'driver_arrived' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleStartRide}
            disabled={isUpdatingStatus}
          >
            {isUpdatingStatus ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.actionButtonText}>Start Ride</Text>
            )}
          </TouchableOpacity>
        )}

        {activeRide.status === 'started' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleCompleteRide}
            disabled={isUpdatingStatus}
          >
            {isUpdatingStatus ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.actionButtonText}>Complete Ride</Text>
            )}
          </TouchableOpacity>
        )}

        {activeRide.status === 'completed' && (
          <View style={styles.completedRide}>
            <CheckCircle size={48} color="#34C759" />
            <Text style={styles.completedText}>Ride Completed</Text>
            <Text style={styles.fareText}>${activeRide.fare}</Text>
          </View>
        )}
      </View>
    );
  };

  if (locationPermissionDenied) {
    return (
      <View style={styles.permissionDeniedContainer}>
        <Text style={styles.permissionDeniedText}>
          Location permission is required to use this app. Please enable location services in your settings.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={() => Location.requestForegroundPermissionsAsync()}
        >
          <Text style={styles.permissionButtonText}>Request Permission Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        region={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {activeRide && (
          <>
            <Marker
              coordinate={{
                latitude: activeRide.source.coordinates[1],
                longitude: activeRide.source.coordinates[0],
              }}
              title="Pickup"
              pinColor="#34C759"
            />
            <Marker
              coordinate={{
                latitude: activeRide.destination.coordinates[1],
                longitude: activeRide.destination.coordinates[0],
              }}
              title="Destination"
              pinColor="#FF3B30"
            />
            
            <MapViewDirections
              origin={{
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude
              }}
              destination={
                activeRide.status === 'accepted' || activeRide.status === 'driver_arrived' 
                  ? {
                      latitude: activeRide.source.coordinates[1],
                      longitude: activeRide.source.coordinates[0]
                    }
                  : {
                      latitude: activeRide.destination.coordinates[1],
                      longitude: activeRide.destination.coordinates[0]
                    }
              }
              apikey={GOOGLE_MAPS_APIKEY}
              strokeWidth={4}
              strokeColor="#1a73e8"
              optimizeWaypoints={true}
              onReady={result => {
                mapRef.current?.fitToCoordinates(result.coordinates, {
                  edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
                  animated: true,
                });
              }}
            />
          </>
        )}
      </MapView>

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.header}>
          <View style={styles.onlineStatusContainer}>
            <Text style={styles.statusLabel}>
              {isOnline ? "You're Online" : "You're Offline"}
            </Text>
            <Switch
              trackColor={{ false: '#E0E0E0', true: '#34C759' }}
              thumbColor={'#FFFFFF'}
              ios_backgroundColor="#E0E0E0"
              onValueChange={handleToggleOnline}
              value={isOnline}
              disabled={!!activeRide}
            />
          </View>

          {isOnline && !activeRide && !showRideRequest && (
            <View style={styles.lookingForRidesContainer}>
              <Text style={styles.lookingForRidesText}>
                Looking for rides...
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>

      <Animated.View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
        {showRideRequest && availableRides.length > 0 && (
          <View style={styles.rideRequestContainer}>
            <View style={styles.requestHeader}>
              <Text style={styles.requestTitle}>New Ride Requests ({availableRides.length})</Text>
              <Animated.View
                style={[
                  styles.requestTimerBar,
                  {
                    width: requestTimerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>

            <FlatList
              data={availableRides}
              renderItem={renderRideItem}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.ridesList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}

        {activeRide && renderActiveRide()}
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
  onlineStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  lookingForRidesContainer: {
    backgroundColor: '#FFF8E1',
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  lookingForRidesText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFCC00',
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
  rideRequestContainer: {
    flex: 1,
  },
  ridesList: {
    paddingBottom: 20,
  },
  rideItemContainer: {
    marginBottom: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
  },
  rideItemActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  requestHeader: {
    marginBottom: 16,
  },
  requestTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  requestTimerBar: {
    height: 4,
    backgroundColor: '#FFCC00',
    borderRadius: 2,
  },
  declineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F0',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 1,
    marginRight: 12,
  },
  declineButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
    marginLeft: 8,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 1,
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  activeRideContainer: {
    flex: 1,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  passengerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passengerPhoto: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  passengerPhotoPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#34C759',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passengerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  rideStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  contactButtons: {
    flexDirection: 'row',
  },
  contactButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  rideDetails: {
    marginBottom: 20,
  },
  rideDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rideDetailText: {
    fontSize: 14,
    color: '#212121',
    marginLeft: 8,
  },
  actionButton: {
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  completedRide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  completedText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginTop: 16,
  },
  fareText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontSize: 16,
    color: '#212121',
  },
  permissionDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  permissionDeniedText: {
    fontSize: 16,
    color: '#212121',
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#FFCC00',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
