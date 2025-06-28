import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { Star, Navigation, Clock, DollarSign } from 'lucide-react-native';

type RideRequestType = {
  id: string;
  passengerName: string;
  passengerRating: number;
  passengerPhoto: string;
  pickupLocation: string;
  dropoffLocation: string;
  estimatedDistance: string;
  estimatedDuration: string;
  fare: number;
  rideType: string;
  isGirl?: boolean; // Optional gender indicator
};

interface RideRequestProps {
  request: RideRequestType | null | any;
  isLoading?: boolean;
}

export function RideRequest({ request, isLoading = false }: RideRequestProps) {
  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#FFCC00" />
        <Text style={styles.loadingText}>Looking for rides...</Text>
      </View>
    );
  }

  if (!request) {
    return (
      <View style={[styles.container, styles.emptyContainer]}>
        <Image
          source={require('@/assets/images/undraw_empty_4zx0.svg')} // Add a placeholder image
          style={styles.emptyImage}
          resizeMode="contain"
        />
        <Text style={styles.emptyText}>No ride requests available</Text>
        <Text style={styles.emptySubtext}>
          We'll notify you when a new ride request comes in
        </Text>
      </View>
    );
  }

  // Fallback for missing passenger photo
  const photoSource = request.passengerPhoto
    ? { uri: request.passengerPhoto }
    : require('@/assets/images/3135715.png');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>New Ride Request</Text>
        <View style={[
          styles.rideTypeBadge,
          request.isGirl && styles.femaleRideBadge
        ]}>
          <Text style={styles.rideTypeText}>
            {request.rideType}
            {request.isGirl && ' ♀'}
          </Text>
        </View>
      </View>

      <View style={styles.passengerInfo}>
        <Image
          source={photoSource}
          style={styles.passengerPhoto}
          onError={() => console.log('Error loading passenger photo')}
        />
        <View style={styles.passengerDetails}>
          <Text style={styles.passengerName} numberOfLines={1}>
            {request.passengerName}
          </Text>
          <View style={styles.ratingContainer}>
            <Star size={16} color="#FFCC00" fill="#FFCC00" />
            <Text style={styles.ratingText}>
              {request.passengerRating.toFixed(1)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tripDetails}>
        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, styles.pickupDot]} />
          </View>
          <Text style={styles.locationText} numberOfLines={2}>
            {request.pickupLocation}
          </Text>
        </View>

        <View style={styles.locationLine} />

        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, styles.dropoffDot]} />
          </View>
          <Text style={styles.locationText} numberOfLines={2}>
            {request.dropoffLocation}
          </Text>
        </View>
      </View>

      <View style={styles.tripMetrics}>
        <View style={styles.tripMetricItem}>
          <Navigation size={16} color="#757575" />
          <Text style={styles.tripMetricText}>
            {request.estimatedDistance || 'N/A'}
          </Text>
        </View>

        <View style={styles.tripMetricItem}>
          <Clock size={16} color="#757575" />
          <Text style={styles.tripMetricText}>
            {request.estimatedDuration || 'N/A'}
          </Text>
        </View>

        <View style={styles.tripMetricItem}>
          <DollarSign size={16} color="#757575" />
          <Text style={styles.tripMetricText}>
            ${request.fare ? request.fare : '0.00'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  passengerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 16,
  },
  passengerPhoto: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5', // Fallback background
  },
  passengerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  passengerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
    maxWidth: '80%',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#757575',
    marginLeft: 4,
  },
  tripDetails: {
    marginBottom: 16,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  locationIconContainer: {
    width: 20,
    alignItems: 'center',
    marginRight: 12,
    paddingTop: 2, // Better alignment for text
  },
  pickupDot: {
    backgroundColor: '#147EFB',
  },
  dropoffDot: {
    backgroundColor: '#FFCC00',
  },
  locationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  locationLine: {
    width: 2,
    height: 20,
    backgroundColor: '#E0E0E0',
    marginLeft: 10,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
    lineHeight: 20, // Better for multiline
  },
  tripMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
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
  rideTypeBadge: {
    backgroundColor: '#F8F8F8',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  femaleRideBadge: {
    backgroundColor: '#FFF0F5',
  },
  rideTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#757575',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#757575',
  },
});