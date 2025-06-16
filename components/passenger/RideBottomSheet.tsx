import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Car, Clock, Navigation, DollarSign } from 'lucide-react-native';

interface RideBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  destination: string;
  estimatedTime: string;
  estimatedDistance: string;
  estimatedFare: number;
}

export function RideBottomSheet({
  visible,
  onClose,
  onConfirm,
  destination,
  estimatedTime,
  estimatedDistance,
  estimatedFare,
}: RideBottomSheetProps) {
  return (
    <View style={styles.container}>
      <View style={styles.handle} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Ride Details</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>Cancel</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Clock size={20} color="#757575" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Estimated Time</Text>
              <Text style={styles.detailValue}>{estimatedTime}</Text>
            </View>
          </View>
          
          <View style={styles.detailItem}>
            <Navigation size={20} color="#757575" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{estimatedDistance}</Text>
            </View>
          </View>
          
          <View style={styles.detailItem}>
            <DollarSign size={20} color="#757575" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Estimated Fare</Text>
              <Text style={styles.detailValue}>${estimatedFare.toFixed(2)}</Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
          <Text style={styles.confirmButtonText}>Confirm Ride</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212121',
  },
  closeButton: {
    fontSize: 16,
    color: '#FF3B30',
  },
  details: {
    marginBottom: 24,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailContent: {
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#757575',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginTop: 4,
  },
  confirmButton: {
    backgroundColor: '#147EFB',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});