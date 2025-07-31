import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Calendar } from 'lucide-react-native';
import { RideHistoryItem } from '@/components/passenger/RideHistoryItem';
import { BASE_URL } from '@/env';
import * as SecureStore from 'expo-secure-store';

interface Ride {
  id: string;
  source: string;
  destination: string;
  fare: number;
  totalTime: number;
  rideType: string;
  date: string;
  status: 'completed' | 'canceled';
  driver: {
    username: string;
    photo?: string;
    rating: number;
    carModel?: string;
    carColor?: string;
    licensePlate?: string;
  };
}

const validTypes = ["weekly", "monthly", "total"];

export default function HistoryScreen() {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('total');
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  
  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'completed', label: 'Completed' },
    { id: 'canceled', label: 'Canceled' },
  ];

  const timeFilterOptions = [
    { id: 'total', label: 'All Time' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'weekly', label: 'Weekly' },
  ];

  const filteredRides = selectedFilter === 'all' 
    ? rides 
    : rides.filter(ride => ride.status === selectedFilter);

  const getHistory = async () => {
    setLoading(true);
    const token = await SecureStore.getItemAsync('token');

    try {
      const response = await fetch(`${BASE_URL}/ride/passenger/rides?type=${timeFilter}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch ride history');
      }

      const data = await response.json();
      console.log("Ride History:", data);

      // Transform the API data
      const formattedRides = data.rides.map((ride: any, index: number) => ({
        id: ride._id || `ride-${index}`,
        source: ride.source || 'Unknown location',
        destination: ride.destination || 'Unknown location',
        fare: ride.fare || 0,
        totalTime: ride.totalTime || 0,
        rideType: ride.rideType || 'standard',
        date: ride.createdAt || new Date(Date.now() - (index * 24 * 60 * 60 * 1000)).toISOString(),
        status: ride.status || 'completed',
        driver: {
          username: ride.driver?.username || `Driver ${index + 1}`,
          photo: ride.driver?.photo || 'https://www.theredpointcenter.com/_astro/redpoint-femaleavatar.FECkeXY3_Z2plDv7.webp',
          rating: ride.driver?.rating || 4.5 + (Math.random() * 0.5),
          carModel: ride.driver?.carModel || 'Not available',
          carColor: ride.driver?.carColor || 'Not available',
          licensePlate: ride.driver?.licensePlate || 'Not available'
        }
      }));

      setRides(formattedRides);
    } catch (error) {
      console.error('Error fetching ride history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getHistory();
  }, [timeFilter]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Ride History</Text>
        
        <TouchableOpacity 
          style={styles.calendarButton}
          onPress={() => {
            // Cycle through time filters
            const currentIndex = validTypes.indexOf(timeFilter);
            const nextIndex = (currentIndex + 1) % validTypes.length;
            setTimeFilter(validTypes[nextIndex]);
          }}
        >
          <Calendar size={20} color="#fa1291" />
          <Text style={styles.calendarText}>
            {timeFilterOptions.find(f => f.id === timeFilter)?.label || 'Filter'}
          </Text>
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
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fa1291" />
        </View>
      ) : (
        <FlatList
          data={filteredRides}
          renderItem={({ item }) => (
            <RideHistoryItem
              ride={{
                id: item.id,
                driverName: item.driver.username,
                driverPhoto: item.driver.photo ?? '',
                driverRating: item.driver.rating,
                pickup: item.source,
                destination: item.destination,
                date: item.date,
                price: item.fare,
                status: item.status,
                carModel: item.driver.carModel ?? '',
                carColor: item.driver.carColor ?? '',
                carPlate: item.driver.licensePlate ?? '',
              }}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No rides found</Text>
            </View>
          }
        />
      )}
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
    paddingBottom: 32,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});