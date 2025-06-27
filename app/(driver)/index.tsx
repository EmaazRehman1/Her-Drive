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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker } from 'react-native-maps';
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
} from 'lucide-react-native';
import { RideRequest } from '@/components/driver/RideRequest';
import * as Location from 'expo-location';
const INITIAL_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

import { BASE_URL } from '@/env';
import * as SecureStore from 'expo-secure-store';
// Sample ride request data
// const sampleRideRequest = {
//   id: 'ride-123',
//   passengerName: 'Michael Brown',
//   passengerRating: 4.8,
//   passengerPhoto:
//     'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
//   pickupLocation: '123 Market Street, San Francisco',
//   dropoffLocation: 'San Francisco International Airport',
//   estimatedDistance: '18.5 mi',
//   estimatedDuration: '32 min',
//   fare: 42.5,
//   rideType: 'Standard',
// };

export default function DriverHomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [showRideRequest, setShowRideRequest] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [rideStatus, setRideStatus] = useState(''); // 'accepted', 'arrived', 'inProgress', 'completed'
  const bottomSheetHeight = useRef(new Animated.Value(0)).current;
  const requestTimerAnim = useRef(new Animated.Value(1)).current;
  const mapRef = useRef<MapView>(null);
  const [availableRides, setAvailableRides] = useState([]);
  const [isFetchingRides, setIsFetchingRides] = useState(false);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    if (isOnline) {
      const timer = setTimeout(() => {
        setShowRideRequest(true);
        animateBottomSheet(400);
        startRequestTimer();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isOnline]);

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
      // If timer completes and ride isn't accepted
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

  // const handleToggleOnline = () => {
  //   setIsOnline(!isOnline);
  //   if (!isOnline) {
  //     // Coming online
  //   } else {
  //     // Going offline
  //     setShowRideRequest(false);
  //     setActiveRide(null);
  //     setRideStatus('');
  //     animateBottomSheet(0);
  //   }
  // };
  useEffect(() => {
    let intervalId;

    if (isOnline && !activeRide) {
      // Fetch immediately and then every 10 seconds
      fetchAvailableRides();
      intervalId = setInterval(fetchAvailableRides, 10000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOnline, activeRide, location]);


  const handleToggleOnline = async () => {
    const newOnlineStatus = !isOnline;
    setIsOnline(newOnlineStatus);

    if (newOnlineStatus) {
      // Get current location when going online
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission denied', 'Location permission is required to find rides');
          setIsOnline(false);
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude
        });

        // Start polling for rides
        fetchAvailableRides();
      } catch (error) {
        console.error('Error getting location:', error);
        setIsOnline(false);
      }
    } else {
      // Going offline - cleanup
      setShowRideRequest(false);
      setActiveRide(null);
      setAvailableRides([]);
      animateBottomSheet(0);
    }
  };

  const handleAcceptRide = () => {
    setShowRideRequest(false);
    // setActiveRide(sampleRideRequest);
    setRideStatus('accepted');
    animateBottomSheet(300);
    resetRequestTimer();
  };

  const handleDeclineRide = () => {
    setShowRideRequest(false);
    animateBottomSheet(0);
    resetRequestTimer();
    Alert.alert(
      'Ride Declined',
      "You've declined this ride. We'll notify the passenger and find another driver."
    );
  };

  const handleArriveAtPickup = () => {
    setRideStatus('arrived');
  };

  const handleStartRide = () => {
    setRideStatus('inProgress');
  };

  const handleCompleteRide = () => {
    setRideStatus('completed');

    Alert.alert(
      'Ride Completed',
      'The ride has been completed successfully. Thanks for using RideZen!',
      [
        {
          text: 'Rate Passenger',
          onPress: () => {
            // Handle rating
            setActiveRide(null);
            setRideStatus('');
            animateBottomSheet(0);
          },
        },
        {
          text: 'Close',
          onPress: () => {
            setActiveRide(null);
            setRideStatus('');
            animateBottomSheet(0);
          },
        },
      ]
    );
  };

  const fetchAvailableRides = async () => {
    if (!isOnline || !location) return;

    setIsFetchingRides(true);
    try {
      const token = await SecureStore.getItemAsync('token');
      const response = await fetch(
        `${BASE_URL}/ride/available?latitude=${location.latitude}&longitude=${location.longitude}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      console.log('Available Rides Response:', response);

      
      const data = await response.json();
      console.log('Available Rides Data:', data);
      if (!response.ok) {
        throw new Error('Failed to fetch rides');
      }
      setAvailableRides(data);

      // Automatically show the first ride request if available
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

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <MapView
        ref={mapRef}
        style={styles.map}
        // provider={PROVIDER_GOOGLE}
        initialRegion={INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton
      >
        <Marker coordinate={{ latitude: 37.78825, longitude: -122.4324 }} />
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

      <Animated.View
        style={[styles.bottomSheet, { height: bottomSheetHeight }]}
      >
        {/* {showRideRequest && availableRides.length > 0 && (
          <View style={styles.rideRequestContainer}>
            <View style={styles.requestHeader}>
              <Text style={styles.requestTitle}>New Ride Request</Text>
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
            
            <RideRequest request={availableRides[0]} />
           

            <View style={styles.requestActions}>
              <TouchableOpacity
                style={styles.declineButton}
                onPress={handleDeclineRide}
              >
                <X size={24} color="#FF3B30" />
                <Text style={styles.declineButtonText}>Decline</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.acceptButton}
                onPress={handleAcceptRide}
              >
                <Check size={24} color="#FFFFFF" />
                <Text style={styles.acceptButtonText}>Accept</Text>
              </TouchableOpacity>
            </View>
          </View>
        )} */}
        {showRideRequest && (
          <View style={styles.rideRequestContainer}>
            <View style={styles.requestHeader}>
              <Text style={styles.requestTitle}>
                {availableRides.length > 0 ? 'New Ride Request' : 'No Rides Available'}
              </Text>
              {availableRides.length > 0 && (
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
              )}
            </View>

            <RideRequest request={availableRides[0] || null} />

            {availableRides.length > 0 && (
              <View style={styles.requestActions}>
                <TouchableOpacity
                  style={styles.declineButton}
                  onPress={handleDeclineRide}
                >
                  <X size={24} color="#FF3B30" />
                  <Text style={styles.declineButtonText}>Decline</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.acceptButton}
                  onPress={handleAcceptRide}
                >
                  <Check size={24} color="#FFFFFF" />
                  <Text style={styles.acceptButtonText}>Accept</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        {activeRide && (
          <View style={styles.activeRideContainer}>
            <View style={styles.rideStatusBar}>
              <View
                style={[
                  styles.rideStatusDot,
                  rideStatus !== 'accepted' ? styles.rideStatusCompleted : {},
                ]}
              />
              <View
                style={[
                  styles.rideStatusLine,
                  rideStatus !== 'accepted'
                    ? styles.rideStatusLineCompleted
                    : {},
                ]}
              />
              <View
                style={[
                  styles.rideStatusDot,
                  rideStatus === 'arrived' ||
                    rideStatus === 'inProgress' ||
                    rideStatus === 'completed'
                    ? styles.rideStatusCompleted
                    : {},
                ]}
              />
              <View
                style={[
                  styles.rideStatusLine,
                  rideStatus === 'inProgress' || rideStatus === 'completed'
                    ? styles.rideStatusLineCompleted
                    : {},
                ]}
              />
              <View
                style={[
                  styles.rideStatusDot,
                  rideStatus === 'completed' ? styles.rideStatusCompleted : {},
                ]}
              />
            </View>

            <View style={styles.rideStatusLabels}>
              <Text style={styles.rideStatusLabel}>
                {rideStatus === 'accepted' ? 'Drive to pickup' : 'Accepted'}
              </Text>
              <Text style={styles.rideStatusLabel}>
                {rideStatus === 'arrived' ? 'Start ride' : 'At pickup'}
              </Text>
              <Text style={styles.rideStatusLabel}>
                {rideStatus === 'inProgress' ? 'Complete ride' : 'Dropoff'}
              </Text>
            </View>

            <View style={styles.activeRideInfo}>
              <View style={styles.passengerInfo}>
                <Image
                  source={{ uri: activeRide.passengerPhoto }}
                  style={styles.passengerPhoto}
                />

                <View style={styles.passengerDetails}>
                  <Text style={styles.passengerName}>
                    {activeRide.passengerName}
                  </Text>
                  <View style={styles.ratingContainer}>
                    <Text style={styles.starIcon}>★</Text>
                    <Text style={styles.ratingText}>
                      {activeRide.passengerRating}
                    </Text>
                  </View>
                </View>

                <View style={styles.contactActions}>
                  <TouchableOpacity style={styles.contactButton}>
                    <Phone size={18} color="#147EFB" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.contactButton}>
                    <MessageSquare size={18} color="#147EFB" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.tripDetails}>
                <View style={styles.locationContainer}>
                  <View style={styles.locationIconContainer}>
                    <View
                      style={[
                        styles.locationDot,
                        { backgroundColor: '#147EFB' },
                      ]}
                    />
                  </View>
                  <Text style={styles.locationText}>
                    {activeRide.pickupLocation}
                  </Text>
                </View>

                <View style={styles.locationLine} />

                <View style={styles.locationContainer}>
                  <View style={styles.locationIconContainer}>
                    <View
                      style={[
                        styles.locationDot,
                        { backgroundColor: '#FFCC00' },
                      ]}
                    />
                  </View>
                  <Text style={styles.locationText}>
                    {activeRide.dropoffLocation}
                  </Text>
                </View>
              </View>

              <View style={styles.tripMetrics}>
                <View style={styles.tripMetricItem}>
                  <Clock size={16} color="#757575" />
                  <Text style={styles.tripMetricText}>
                    {activeRide.estimatedDuration}
                  </Text>
                </View>

                <View style={styles.tripMetricItem}>
                  <Navigation size={16} color="#757575" />
                  <Text style={styles.tripMetricText}>
                    {activeRide.estimatedDistance}
                  </Text>
                </View>

                <View style={styles.tripMetricItem}>
                  <DollarSign size={16} color="#757575" />
                  <Text style={styles.tripMetricText}>
                    ${activeRide.fare.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            {rideStatus === 'accepted' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleArriveAtPickup}
              >
                <Text style={styles.actionButtonText}>Arrived at Pickup</Text>
                <ChevronRight size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}

            {rideStatus === 'arrived' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleStartRide}
              >
                <Text style={styles.actionButtonText}>Start Ride</Text>
                <ChevronRight size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}

            {rideStatus === 'inProgress' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleCompleteRide}
              >
                <Text style={styles.actionButtonText}>Complete Ride</Text>
                <Check size={20} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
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
  requestActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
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
  rideStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginBottom: 8,
  },
  rideStatusDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
    zIndex: 1,
  },
  rideStatusCompleted: {
    backgroundColor: '#34C759',
  },
  rideStatusLine: {
    height: 3,
    backgroundColor: '#E0E0E0',
    flex: 1,
  },
  rideStatusLineCompleted: {
    backgroundColor: '#34C759',
  },
  rideStatusLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  rideStatusLabel: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
    width: 80,
  },
  activeRideInfo: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  passengerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 16,
  },
  passengerPhoto: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  passengerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  passengerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  starIcon: {
    color: '#FFCC00',
    fontSize: 14,
    marginRight: 4,
  },
  ratingText: {
    color: '#757575',
    fontSize: 14,
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  tripDetails: {
    marginBottom: 16,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationIconContainer: {
    width: 20,
    alignItems: 'center',
    marginRight: 12,
  },
  locationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  locationText: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
  locationLine: {
    width: 2,
    height: 20,
    backgroundColor: '#E0E0E0',
    marginLeft: 10,
    marginBottom: 8,
  },
  tripMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 16,
  },
  tripMetricItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tripMetricText: {
    fontSize: 14,
    color: '#212121',
    marginLeft: 8,
  },
  actionButton: {
    backgroundColor: '#FFCC00',
    flexDirection: 'row',
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  requestSubtitle: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
});
