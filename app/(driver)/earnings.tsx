import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  FlatList,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  MapPin,
  ChevronDown,
  Calendar
} from 'lucide-react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { EarningsHistoryItem } from '@/components/driver/EarningsHistoryItem';
// import { useAuth } from '@/context/AuthContext';
// import { makeRequest } from '@/lib/api';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '@/env';

const { width } = Dimensions.get('window');

// Types for our API responses
type StatsResponse = {
  stats: {
    totalEarning: number;
    totalTrips: number;
    totalDuration: number;
  };
  percentageChange: {
    totalEarning: number;
    totalTrips: number;
    totalDuration: number;
  };
};

type RideHistoryItem = {
  _id: string;
  source: {
    address: string;
  };
  destination: {
    address: string;
  };
  fare: number;
  timeStarted: string;
  timeEnded: string;
  rideType: string;
  passenger:any;
};

export default function EarningsScreen() {
  // const { user } = useAuth();
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'total'>('weekly');
  const [showPeriodSelector, setShowPeriodSelector] = useState(false);
  const [stats, setStats] = useState<StatsResponse | any>(null);
  const [user,setUser] = useState<any>(null);

  const [rides, setRides] = useState<RideHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const periodOptions = [
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'total', label: 'Total' },
  ];
  
  const getPeriodLabel = () => {
    switch (period) {
      case 'weekly':
        return 'This Week';
      case 'monthly':
        return 'This Month';
      case 'total':
        return 'All Time';
      default:
        return 'This Week';
    }
  };
  
    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
      const token = await SecureStore.getItemAsync('token');
      console.log(token)
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    console.log(response)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch stats data
      const statsResponse = await fetchWithAuth(
        `${BASE_URL}/ride/driver/stats?type=${period}`
      );
      setStats(statsResponse);
      
      // Fetch rides data
      const ridesResponse = await fetchWithAuth(
        `${BASE_URL}/ride/driver/rides?type=${period}`
      );
      setRides(ridesResponse.rides);
      
      setError(null);
    } catch (err) {
      setError('Failed to load earnings data');
      console.error('Error fetching earnings data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  
  useEffect(() => {

     const fetchUserData = async () => {
           const userdata = await SecureStore.getItemAsync('user');
           setUser(JSON.parse(userdata || '{}'));
         };
     
      fetchUserData();
   
      fetchStats();
  
  }, [period]);

  const getComparisonText = () => {
    if (!stats) return '';
    
    const percentage = stats.percentageChange.totalEarning;
    const direction = percentage >= 0 ? '↑' : '↓';
    const absPercentage = Math.abs(percentage).toFixed(0);
    
    switch (period) {
      case 'weekly':
        return `${direction} ${absPercentage}% from last week`;
      case 'monthly':
        return `${direction} ${absPercentage}% from last month`;
      case 'total':
        return '';
      default:
        return '';
    }
  };
  
  const getChartData = () => {
    // Generate some sample data since the API doesn't provide historical breakdown
    // In a real app, you might want to modify your API to provide this
    const labels = [];
    const dataPoints = 6;
    const data = [];
    
    // Create some sample data based on the current stats
    const baseValue = stats ? stats.stats.totalEarning / dataPoints : 0;
    
    for (let i = 0; i < dataPoints; i++) {
      data.push(Math.max(0, baseValue * (0.8 + Math.random() * 0.4)));
      
      switch (period) {
        case 'weekly':
          labels.push(`Day ${i + 1}`);
          break;
        case 'monthly':
          labels.push(`Week ${i + 1}`);
          break;
        case 'total':
          labels.push(`${i + 1} mo`);
          break;
      }
    }
    
    // Ensure the last data point matches our actual total
    if (stats && data.length > 0) {
      data[data.length - 1] = stats.stats.totalEarning;
    }
    
    return {
      labels,
      datasets: [{ data }]
    };
  };

  const formatRideHistory = (ride: RideHistoryItem) => {
    const startTime = ride.timeStarted ? new Date(ride.timeStarted) : null;
    const endTime = ride.timeEnded ? new Date(ride.timeEnded) : null;
    
    let duration = 'N/A';
    if (startTime && endTime) {
      const minutes = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
      duration = `${minutes} min`;
    }
    console.log(ride)
    
    return {
      id: ride._id,
      date: ride.timeStarted,
      pickup: ride.source || 'Unknown location',
      dropoff: ride.destination || 'Unknown location',
      fare: ride.fare || 0,
      type: ride.rideType || 'Standard',
      duration,
      // passenger:ride.passenger,
      passenger: {
        username: ride.passenger?.username || 'Unknown',
        // Add other passenger properties you might need with fallbacks
      },
      distance: 'N/A', // Not provided by API
    };
  };

  if (loading && !stats) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff00d9ff" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchStats}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
        <TouchableOpacity 
          style={styles.periodSelector}
          onPress={() => setShowPeriodSelector(!showPeriodSelector)}
        >
          <Calendar size={18} color="#ff00d9ff" />
          <Text style={styles.periodText}>{getPeriodLabel()}</Text>
          <ChevronDown size={18} color="#ff00d9ff" />
        </TouchableOpacity>
      </View>
      
      {showPeriodSelector && (
        <View style={styles.periodOptionsContainer}>
          {periodOptions.map(option => (
            <TouchableOpacity 
              key={option.id}
              style={[
                styles.periodOption,
                period === option.id && styles.periodOptionActive
              ]}
              onPress={() => {
                setPeriod(option.id as 'weekly' | 'monthly' | 'total');
                setShowPeriodSelector(false);
              }}
            >
              <Text 
                style={[
                  styles.periodOptionText,
                  period === option.id && styles.periodOptionTextActive
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.earningsSummary}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>Total Earnings</Text>
              <Text style={styles.summaryAmount}>
                ${stats?.stats.totalEarning.toFixed(2) || '0.00'}
              </Text>
              <Text style={[
                styles.comparisonText,
                { color: stats?.percentageChange.totalEarning >= 0 ? '#34C759' : '#FF3B30' }
              ]}>
                {getComparisonText()}
              </Text>
            </View>
            
            <View style={styles.earningsIcon}>
              <TrendingUp size={28} color="#FFFFFF" />
            </View>
          </View>
          
          <View style={styles.metrics}>
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <MapPin size={16} color="#ff00d9ff" />
              </View>
              <Text style={styles.metricValue}>{stats?.stats.totalTrips || 0}</Text>
              <Text style={styles.metricLabel}>Trips</Text>
            </View>
            
            <View style={styles.metricSeparator} />
            
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <Clock size={16} color="#ff00d9ff" />
              </View>
              <Text style={styles.metricValue}>
                {stats ? stats.stats.totalDuration.toFixed(1) : '0.0'}h
              </Text>
              <Text style={styles.metricLabel}>Online</Text>
            </View>
            
            <View style={styles.metricSeparator} />
            
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <DollarSign size={16} color="#ff00d9ff" />
              </View>
              <Text style={styles.metricValue}>
                ${stats ? (stats.stats.totalTrips > 0 
                  ? (stats.stats.totalEarning / stats.stats.totalTrips).toFixed(2) 
                  : '0.00') : '0.00'}
              </Text>
              <Text style={styles.metricLabel}>Per ride</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Earnings Trend</Text>
          <LineChart
            data={getChartData()}
            width={width - 32}
            height={220}
            yAxisSuffix="$"
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#FFFFFF',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(255, 204, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(117, 117, 117, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '5',
                strokeWidth: '2',
                stroke: '#ff00d9ff',
              },
            }}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </View>
        
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Recent Trips</Text>
          <FlatList
            data={rides.slice(0, 5).map(formatRideHistory)}
            renderItem={({ item }) => <EarningsHistoryItem ride={item} />}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>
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
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffb6c1d3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#070102ff',
    marginHorizontal: 8,
  },
  periodOptionsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    padding: 8,
  },
  periodOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F0F0F0',
  },
  periodOptionActive: {
    backgroundColor: '#FFB6C1',
  },
  periodOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
  },
  periodOptionTextActive: {
    color: '#FFFFFF',
  },
  earningsSummary: {
    backgroundColor: '#ffe1f6ff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  comparisonText: {
    fontSize: 14,
  },
  earningsIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ff00d9ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metrics: {
    flexDirection: 'row',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: '#757575',
  },
  metricSeparator: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  historyContainer: {
    margin: 16,
    marginTop: 0,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#ff00d9ff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});