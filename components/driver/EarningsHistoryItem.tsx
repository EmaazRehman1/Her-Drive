import { View, Text, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { MapPin, Clock, Navigation } from 'lucide-react-native';

interface RideHistoryItemProps {
  ride: {
    id: string;
    date: string;
    pickup: string;
    dropoff: string;
    fare: number;
    type: string;
    duration: string;
    distance: string;
    estimatedFare:string;
    passenger:any
  };
}

export function EarningsHistoryItem({ ride }: RideHistoryItemProps | any) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.date}>
          {/* {format(new Date(ride.date), 'MMM d, h:mm a')} */}
          {ride.passenger.username}
        </Text>
        <Text style={styles.fare}>${ride.fare}</Text>
      </View>
      
      <View style={styles.tripDetails}>
        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#147EFB' }]} />
          </View>
          <Text style={styles.locationText}>{ride.pickup}</Text>
        </View>
        
        <View style={styles.locationLine} />
        
        <View style={styles.locationContainer}>
          <View style={styles.locationIconContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#FFCC00' }]} />
          </View>
          <Text style={styles.locationText}>{ride.dropoff}</Text>
        </View>
      </View>
      
      <View style={styles.tripMetrics}>
        <View style={styles.tripMetricItem}>
          <Clock size={16} color="#757575" />
          <Text style={styles.tripMetricText}>{ride.duration}</Text>
        </View>
        
        <View style={styles.tripMetricItem}>
          <Navigation size={16} color="#757575" />
          <Text style={styles.tripMetricText}>{ride.distance}</Text>
        </View>
        
        <View style={styles.rideTypeContainer}>
          <Text style={styles.rideTypeText}>{ride.type}</Text>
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
    marginBottom: 16,
  },
  date: {
    fontSize: 14,
    color: '#757575',
  },
  fare: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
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
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  locationLine: {
    width: 2,
    height: 16,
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
    alignItems: 'center',
  },
  tripMetricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  tripMetricText: {
    fontSize: 14,
    color: '#757575',
    marginLeft: 8,
  },
  rideTypeContainer: {
    backgroundColor: '#F8F8F8',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  rideTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#757575',
  },
});