import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  FlatList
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

const { width } = Dimensions.get('window');

// Sample earnings data
const earningsData:any = {
  daily: [48.25, 75.50, 62.15, 83.75, 55.90, 92.30, 70.25],
  weekly: [350.80, 425.35, 380.75, 460.25],
  monthly: [1650.25, 1820.30, 1945.50, 1730.75, 1890.10, 2050.25],
};

const rideHistoryData = [
  {
    id: '1',
    date: '2025-05-10T09:30:00',
    pickup: 'Financial District',
    dropoff: 'Mission District',
    fare: 22.50,
    type: 'Standard',
    duration: '28 min',
    distance: '8.2 mi',
  },
  {
    id: '2',
    date: '2025-05-10T11:45:00',
    pickup: 'SoMa',
    dropoff: 'Pacific Heights',
    fare: 18.75,
    type: 'Standard',
    duration: '23 min',
    distance: '6.5 mi',
  },
  {
    id: '3',
    date: '2025-05-10T14:20:00',
    pickup: 'Marina District',
    dropoff: 'San Francisco Airport',
    fare: 42.30,
    type: 'Premium',
    duration: '35 min',
    distance: '15.4 mi',
  },
  {
    id: '4',
    date: '2025-05-09T18:15:00',
    pickup: 'Richmond District',
    dropoff: 'Chinatown',
    fare: 16.85,
    type: 'Standard',
    duration: '19 min',
    distance: '5.7 mi',
  },
  {
    id: '5',
    date: '2025-05-09T20:45:00',
    pickup: 'North Beach',
    dropoff: 'Hayes Valley',
    fare: 14.55,
    type: 'Standard',
    duration: '16 min',
    distance: '4.3 mi',
  },
];

export default function EarningsScreen() {
  const [period, setPeriod] = useState('daily');
  const [showPeriodSelector, setShowPeriodSelector] = useState(false);
  
  const periodOptions = [
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
  ];
  
  const getPeriodLabel = () => {
    switch (period) {
      case 'daily':
        return 'Today';
      case 'weekly':
        return 'This Week';
      case 'monthly':
        return 'This Month';
      default:
        return 'Today';
    }
  };
  
  const getTotalEarnings = () => {
    switch (period) {
      case 'daily':
        return earningsData.daily[earningsData.daily.length - 1];
      case 'weekly':
        return earningsData.weekly[earningsData.weekly.length - 1];
      case 'monthly':
        return earningsData.monthly[earningsData.monthly.length - 1];
      default:
        return 0;
    }
  };
  
  const getComparisonText = () => {
    switch (period) {
      case 'daily':
        return '↑ 15% from yesterday';
      case 'weekly':
        return '↑ 8% from last week';
      case 'monthly':
        return '↑ 12% from last month';
      default:
        return '';
    }
  };
  
  const getChartData = () => {
    const labels = [];
    const data = earningsData[period];
    
    switch (period) {
      case 'daily':
        for (let i = 0; i < data.length; i++) {
          labels.push(`${i * 3}h`);
        }
        break;
      case 'weekly':
        labels.push('Week 1', 'Week 2', 'Week 3', 'Week 4');
        break;
      case 'monthly':
        labels.push('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun');
        break;
    }
    
    return {
      labels,
      datasets: [{
        data
      }]
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
        <TouchableOpacity 
          style={styles.periodSelector}
          onPress={() => setShowPeriodSelector(!showPeriodSelector)}
        >
          <Calendar size={18} color="#FFCC00" />
          <Text style={styles.periodText}>{getPeriodLabel()}</Text>
          <ChevronDown size={18} color="#FFCC00" />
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
                setPeriod(option.id);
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
              <Text style={styles.summaryAmount}>${getTotalEarnings().toFixed(2)}</Text>
              <Text style={styles.comparisonText}>{getComparisonText()}</Text>
            </View>
            
            <View style={styles.earningsIcon}>
              <TrendingUp size={28} color="#FFFFFF" />
            </View>
          </View>
          
          <View style={styles.metrics}>
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <MapPin size={16} color="#FFCC00" />
              </View>
              <Text style={styles.metricValue}>24</Text>
              <Text style={styles.metricLabel}>Trips</Text>
            </View>
            
            <View style={styles.metricSeparator} />
            
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <Clock size={16} color="#FFCC00" />
              </View>
              <Text style={styles.metricValue}>18.5h</Text>
              <Text style={styles.metricLabel}>Online</Text>
            </View>
            
            <View style={styles.metricSeparator} />
            
            <View style={styles.metricItem}>
              <View style={styles.metricIconContainer}>
                <DollarSign size={16} color="#FFCC00" />
              </View>
              <Text style={styles.metricValue}>$3.80</Text>
              <Text style={styles.metricLabel}>Per mile</Text>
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
                stroke: '#FFCC00',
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
            data={rideHistoryData}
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
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFCC00',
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
    backgroundColor: '#FFCC00',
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
    backgroundColor: '#FFF8E1',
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
    color: '#34C759',
  },
  earningsIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFCC00',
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
});