import { View, Text, StyleSheet, Image } from 'react-native';
import { Star, Navigation, Clock, DollarSign } from 'lucide-react-native';

interface RideRequestProps {
  request: {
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
  } | null;
}

export function RideRequest({ request }: RideRequestProps) {

  if (!request) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No active ride requests</Text>
        <Text style={styles.emptySubtext}>New ride requests will appear here</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.passengerInfo}>
        <Image
          source={{ uri: request.passengerPhoto }}
          style={styles.passengerPhoto}
        />
        <View style={styles.passengerDetails}>
          <Text style={styles.passengerName}>{request.passengerName}</Text>
          <View style={styles.ratingContainer}>
            <Star size={16} color="#FFCC00" />
            <Text style={styles.ratingText}>{request.passengerRating}</Text>
          </View>
        </View>
      </View>

      <View style={styles.tripDetails}>
        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#147EFB' }]} />
          </View>
          <Text style={styles.locationText}>{request.pickupLocation}</Text>
        </View>

        <View style={styles.locationLine} />

        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#FFCC00' }]} />
          </View>
          <Text style={styles.locationText}>{request.dropoffLocation}</Text>
        </View>
      </View>

      <View style={styles.tripMetrics}>
        <View style={styles.tripMetricItem}>
          <Navigation size={16} color="#757575" />
          <Text style={styles.tripMetricText}>{request.estimatedDistance}</Text>
        </View>

        <View style={styles.tripMetricItem}>
          <Clock size={16} color="#757575" />
          <Text style={styles.tripMetricText}>{request.estimatedDuration}</Text>
        </View>

        <View style={styles.tripMetricItem}>
          <DollarSign size={16} color="#757575" />
          <Text style={styles.tripMetricText}>${request.fare.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.rideTypeContainer}>
        <Text style={styles.rideTypeText}>{request.rideType}</Text>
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
  },
  passengerDetails: {
    marginLeft: 12,
  },
  passengerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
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
  },
  tripMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  rideTypeContainer: {
    backgroundColor: '#F8F8F8',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  rideTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#757575',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9E9E9E',
  },
});