import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet, Linking, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { MapPinIcon, UserIcon, ClockIcon, CheckCircleIcon, XCircleIcon, RefreshCwIcon, Share2Icon } from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import { cancelRide, getOngoingRide } from '../../Api/ride';
import { Share } from 'react-native';

const GOOGLE_MAPS_APIKEY = 'AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM';

const RideStatusScreen = () => {
  const mapRef = useRef<any>(null);
  const [ride, setRide] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [error, setError] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [refreshInterval, setRefreshInterval] = useState<any>(null);

  const fetchUser = async () => {
    try {
      const userString = await SecureStore.getItemAsync('user');
      if (userString) {
        const userData = JSON.parse(userString);
        setUser(userData);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
    }
  };

  const fetchRideData = async () => {
    try {
      setIsLoading(true);
      const response = await getOngoingRide();
      if (response.data.ride?.length === 0) {
        setError('No ride started at this time');
        setRide(null);
        return;
      }
      setRide(response.data.ride);
      setError(null);
    } catch (err:any) {
      if (err.response?.status === 404) {
        setError('No ride started at this time');
        setRide(null);
      } else {
        setError(err.message || 'Failed to fetch ride data');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const startPolling = () => {
    const interval = setInterval(fetchRideData, 100000);
    setRefreshInterval(interval);
    return () => clearInterval(interval);
  };

  useEffect(() => {
    fetchUser();
    fetchRideData();
    startPolling();

    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    if (ride?.source?.coordinates && ride?.destination?.coordinates) {
      mapRef.current?.fitToCoordinates([
        {
          latitude: ride.source.coordinates[1],
          longitude: ride.source.coordinates[0],
        },
        {
          latitude: ride.destination.coordinates[1],
          longitude: ride.destination.coordinates[0],
        },
      ], {
        edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
        animated: true,
      });
    }
  }, [ride]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchRideData();
  };

  const handleCancelRide = async () => {
    if (!ride?._id) return;
    
    try {
      setIsCanceling(true);
      await cancelRide(ride._id);
      await fetchRideData();
    } catch (err) {
      console.error('Failed to cancel ride:', err);
      setError('Failed to cancel ride. Please try again.');
    } finally {
      setIsCanceling(false);
    }
  };

  const shareLocation = async () => {
    if (!ride?.source?.coordinates || !ride?.destination?.coordinates) return;

    const sourceLat = ride.source.coordinates[1];
    const sourceLng = ride.source.coordinates[0];
    const destLat = ride.destination.coordinates[1];
    const destLng = ride.destination.coordinates[0];

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${sourceLat},${sourceLng}&destination=${destLat},${destLng}&travelmode=driving`;
    const message = `My ride details:\n\nPickup: ${ride.source.address}\nDestination: ${ride.destination.address}\n\nView route on Google Maps: ${mapsUrl}`;

    try {
      if (Platform.OS !== 'web') {
        await Share.share({
          message: message,
          title: 'Share Ride Details',
          url: mapsUrl
        }, {
          dialogTitle: 'Share Ride Details',
          subject: 'My Ride Details'
        });
      } else {
        if (navigator.share) {
          await navigator.share({
            title: 'My Ride Details',
            text: message,
            url: mapsUrl
          });
        } else {
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
          window.open(whatsappUrl, '_blank');
        }
      }
    } catch (error) {
      console.log('Sharing cancelled or failed', error);
      if (Platform.OS !== 'web') {
        Linking.openURL(mapsUrl);
      } else {
        window.open(mapsUrl, '_blank');
      }
    }
  };

  const renderStatusIndicator = () => {
    if (!ride) return null;

    const statusConfig:any = {
      pending: { icon: <ClockIcon color="#F59E0B" size={24} />, text: 'Finding driver...', color: styles.statusPending },
      accepted: { icon: <UserIcon color="#3B82F6" size={24} />, text: 'Driver on the way', color: styles.statusAccepted },
      driver_arrived: { icon: <MapPinIcon color="#10B981" size={24} />, text: 'Driver arrived', color: styles.statusArrived },
      started: { icon: <CheckCircleIcon color="#10B981" size={24} />, text: 'Ride in progress', color: styles.statusStarted },
      completed: { icon: <CheckCircleIcon color="#10B981" size={24} />, text: 'Ride completed', color: styles.statusCompleted },
      canceled: { icon: <XCircleIcon color="#EF4444" size={24} />, text: 'Ride canceled', color: styles.statusCanceled },
    };

    const config = statusConfig[ride.status] || statusConfig.pending;

    return (
      <View style={[styles.statusContainer, config.color]}>
        {config.icon}
        <Text style={styles.statusText}>{config.text}</Text>
      </View>
    );
  };

  const renderDriverInfo = () => {
    if (!ride?.driverId) return null;
    const driverName = ride.driverId.username ||'Driver'; 
    const carDetails = ride.driverId.carType ||'Not available';
    const phoneText = ride.driverId.phone || 'Phone not available';
    const licensePlate = ride.driverId.licensePlate || 'License plate not available';
    const carModel = ride.driverId.carModel || 'Car model not available';
    const carColor = ride.driverId.carColor || 'Car color not available';

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Driver</Text>
        <View style={styles.driverInfo}>
          <View style={styles.avatarContainer}>
            <UserIcon size={24} color="#4B5563" />
          </View>
          <View>
            <Text style={styles.driverName}>{driverName}</Text>
            <Text style={styles.driverDetails}>Car Type: {carDetails}</Text>
            <Text style={styles.driverDetails}>Phone: {phoneText}</Text>
            <Text style={styles.driverDetails}>License Plate: {licensePlate}</Text>
            <Text style={styles.driverDetails}>Car Model: {carModel}</Text>
            <Text style={styles.driverDetails}>Car Color: {carColor}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderRideDetails = () => {
    if (!ride) return null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Ride Details</Text>
          <TouchableOpacity onPress={shareLocation} style={styles.shareButton}>
            <Share2Icon color="#3B82F6" size={20} />
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>From:</Text>
          <Text style={styles.detailText}>{ride.source.address}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>To:</Text>
          <Text style={styles.detailText}>{ride.destination.address}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Fare:</Text>
          <Text style={styles.detailText}>Rs{ride.fare?ride.fare:ride.estimatedFare}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>RideType:</Text>
          <Text style={styles.detailText}>{ride.rideType}</Text>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading ride details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Try Again</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  if (!ride) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.messageText}>No ongoing ride found</Text>
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Check Again</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Ride</Text>
        <TouchableOpacity onPress={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? (
            <ActivityIndicator color="white" />
          ) : (
            <RefreshCwIcon color="white" size={24} />
          )}
        </TouchableOpacity>
      </View>

      {/* Map View */}
      <View style={styles.mapContainer}>
        {isRefreshing && (
          <View style={styles.mapOverlay}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        )}
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: ride.source.coordinates[1],
            longitude: ride.source.coordinates[0],
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          <Marker
            coordinate={{
              latitude: ride.source.coordinates[1],
              longitude: ride.source.coordinates[0],
            }}
          >
            <View style={styles.pickupMarker}>
              <MapPinIcon color="white" size={20} />
            </View>
          </Marker>
          <Marker
            coordinate={{
              latitude: ride.destination.coordinates[1],
              longitude: ride.destination.coordinates[0],
            }}
          >
            <View style={styles.dropoffMarker}>
              <MapPinIcon color="white" size={20} />
            </View>
          </Marker>
          {ride.status && (
            <MapViewDirections
              origin={{
                latitude: ride.source.coordinates[1],
                longitude: ride.source.coordinates[0],
              }}
              destination={{
                latitude: ride.destination.coordinates[1],
                longitude: ride.destination.coordinates[0],
              }}
              apikey="AIzaSyCqw1dzXk74gdrqunxHYiuVLSEIHu4fbcM"
              strokeWidth={4}
              strokeColor="#3B82F6"
            />
          )}
        </MapView>
      </View>

      {/* Content */}
      <ScrollView style={styles.contentContainer}>
        {renderStatusIndicator()}
        {renderDriverInfo()}
        {renderRideDetails()}
        <View style={styles.buttonContainer}>
          {ride.status === 'accepted' && (
            <TouchableOpacity style={[styles.button, styles.contactButton]}>
              <Text style={styles.buttonText}>Contact Driver</Text>
            </TouchableOpacity>
          )}
          {ride.status !== 'completed' && ride.status !== 'canceled' && (
            <TouchableOpacity 
              onPress={handleCancelRide}
              style={[styles.button, styles.cancelButton]}
              disabled={isCanceling}
            >
              {isCanceling ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.buttonText}>Cancel Ride</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    marginTop: 15,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
  },
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    margin: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    position: 'relative',
  },
  mapOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  map: {
    flex: 1,
  },
  pickupMarker: {
    backgroundColor: '#3B82F6',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  dropoffMarker: {
    backgroundColor: '#10B981',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusAccepted: {
    backgroundColor: '#DBEAFE',
  },
  statusArrived: {
    backgroundColor: '#D1FAE5',
  },
  statusStarted: {
    backgroundColor: '#D1FAE5',
  },
  statusCompleted: {
    backgroundColor: '#D1FAE5',
  },
  statusCanceled: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  shareButtonText: {
    marginLeft: 4,
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    backgroundColor: '#E5E7EB',
    padding: 12,
    borderRadius: 50,
    marginRight: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  driverDetails: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  detailItem: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
  },
  buttonContainer: {
    marginTop: 16,
  },
  button: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  contactButton: {
    backgroundColor: '#3B82F6',
  },
  cancelButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
});

export default RideStatusScreen;