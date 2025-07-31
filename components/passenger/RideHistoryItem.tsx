import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { format } from 'date-fns';
import { Star, MapPin, Clock, DollarSign, Car } from 'lucide-react-native';

interface RideHistoryItemProps {
  ride: {
    id: string;
    driverName: string;
    driverPhoto: string;
    driverRating: number;
    pickup: string;
    destination: string;
    date: string;
    price: number;
    status: string;
    carModel: string;
    carColor: string;
    carPlate: string;
  };
}

const width = Dimensions.get('window').width;

export function RideHistoryItem({ ride }: RideHistoryItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.driverInfo}>
          <Image source={{ uri: ride.driverPhoto }} style={styles.driverPhoto} />
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{ride.driverName}</Text>
            {/* <View style={styles.ratingContainer}>
              <Star size={14} color="#FFCC00" />
              <Text style={styles.ratingText}>{ride.driverRating}</Text>
            </View> */}
          </View>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${ride.price.toFixed(2)}</Text>
          <Text style={styles.date}>
            {format(new Date(ride.date), 'MMM d, h:mm a')}
          </Text>
        </View>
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
          <Text style={styles.locationText}>{ride.destination}</Text>
        </View>
      </View>
      
      <View style={styles.carInfo}>
        <Car size={16} color="#757575" />
        <Text style={styles.carText}>
          {ride.carColor} {ride.carModel} • {ride.carPlate}
        </Text>
      </View>
      
      {/* <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>Get Receipt</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionButton, styles.actionButtonSecondary]}>
          <Text style={styles.actionButtonTextSecondary}>Book Again</Text>
        </TouchableOpacity>
      </View> */}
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
    // flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 16,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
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
  priceContainer: {
    alignItems: 'flex-end',
  
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#757575',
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
  carInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  carText: {
    fontSize: 14,
    color: '#757575',
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  actionButtonSecondary: {
    backgroundColor: '#fa1291',
    marginRight: 0,
    marginLeft: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
  },
  actionButtonTextSecondary: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});