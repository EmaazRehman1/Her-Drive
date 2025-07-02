import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Calendar, ChevronRight, Star } from 'lucide-react-native';
import { RideHistoryItem } from '@/components/passenger/RideHistoryItem';

// Sample ride history data
const rideHistoryData = [
  {
    id: '1',
    driverName: 'John Smith',
    driverPhoto: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
    driverRating: 4.8,
    pickup: 'Home',
    destination: 'Work',
    date: '2025-05-10T09:30:00',
    price: 22.50,
    status: 'completed',
    carModel: 'Toyota Camry',
    carColor: 'Silver',
    carPlate: 'ABC123',
  },
  {
    id: '2',
    driverName: 'Sarah Johnson',
    driverPhoto: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=600',
    driverRating: 4.9,
    pickup: 'Work',
    destination: 'Gym',
    date: '2025-05-08T18:15:00',
    price: 18.75,
    status: 'completed',
    carModel: 'Honda Accord',
    carColor: 'Black',
    carPlate: 'XYZ789',
  },
  {
    id: '3',
    driverName: 'Michael Chen',
    driverPhoto: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=600',
    driverRating: 4.7,
    pickup: 'Restaurant',
    destination: 'Home',
    date: '2025-05-05T21:45:00',
    price: 24.30,
    status: 'completed',
    carModel: 'Nissan Altima',
    carColor: 'White',
    carPlate: 'DEF456',
  },
  {
    id: '4',
    driverName: 'Jessica Williams',
    driverPhoto: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=600',
    driverRating: 4.6,
    pickup: 'Airport',
    destination: 'Hotel',
    date: '2025-05-01T14:20:00',
    price: 52.80,
    status: 'completed',
    carModel: 'Ford Explorer',
    carColor: 'Blue',
    carPlate: 'GHI789',
  },
];

export default function HistoryScreen() {
  const [selectedFilter, setSelectedFilter] = useState('all');
  
  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'completed', label: 'Completed' },
    { id: 'canceled', label: 'Canceled' },
  ];

  const filteredRides = selectedFilter === 'all' 
    ? rideHistoryData 
    : rideHistoryData.filter(ride => ride.status === selectedFilter);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Ride History</Text>
        
        <TouchableOpacity style={styles.calendarButton}>
          <Calendar size={20} color="#fa1291" />
          <Text style={styles.calendarText}>Filter by date</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.filtersContainer}>
        {filterOptions.map(filter => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterButton,
              selectedFilter === filter.id && styles.filterButtonActive
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <Text 
              style={[
                styles.filterText,
                selectedFilter === filter.id && styles.filterTextActive
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <FlatList
        data={filteredRides}
        renderItem={({ item }) => <RideHistoryItem ride={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No rides found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
  },
  calendarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(250, 18, 145, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  calendarText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fa1291',
    marginLeft: 8,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#F0F0F0',
  },
  filterButtonActive: {
    backgroundColor: '#fa1291',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9E9E9E',
    textAlign: 'center',
  },
});