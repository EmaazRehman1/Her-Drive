import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  Users, 
  Car, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle
} from 'lucide-react-native';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { DashboardMetricCard } from '@/components/admin/DashboardMetricCard';
import { DashboardAlertCard } from '@/components/admin/DashboardAlertCard';
import { BASE_URL } from '@/env';
import * as SecureStorage from 'expo-secure-store';

const { width } = Dimensions.get('window');

type StatsData = {
  Status: boolean;
  current: {
    drivers: number;
    revenue: number;
    rides: number;
    users: number;
  };
  previous: {
    drivers: number;
    revenue: number;
    rides: number;
    users: number;
  };
  type: string;
};

const THEME_COLOR = '#fa1291';
const THEME_COLOR_LIGHT = '#ff66c4';
const THEME_COLOR_DARK = '#c4006a';

export default function AdminDashboardScreen() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const periodOptions = [
    { id: 'daily', label: 'Today' },
    { id: 'weekly', label: 'This Week' },
    { id: 'monthly', label: 'This Month' },
  ];
  
  const ridesChartData = {
    labels: ["8AM", "10AM", "12PM", "2PM", "4PM", "6PM", "8PM"],
    datasets: [
      {
        data: [25, 45, 28, 80, 99, 65, 40],
        color: (opacity = 1) => `rgba(250, 18, 145, ${opacity})`,
        strokeWidth: 2
      }
    ],
    legend: ["Rides"]
  };
  
  const revenueChartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: [950, 1250, 1100, 1400, 1800, 2200, 1700],
        color: (opacity = 1) => `rgba(196, 0, 106, ${opacity})`,
        strokeWidth: 2
      }
    ],
    legend: ["Revenue"]
  };
  
  const pieChartData = [
    {
      name: "Standard",
      population: 65,
      color: THEME_COLOR_DARK,
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    },
    {
      name: "Premium",
      population: 25,
      color: THEME_COLOR_LIGHT,
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    },
  ];

  const calculatePercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current === 0 ? 0 : 100;
    return ((current - previous) / previous) * 100;
  };

  const formatChangeText = (current: number, previous: number):any => {
    const change = calculatePercentageChange(current, previous);
    const isPositive = change >= 0;
    return {
      value: `${Math.abs(Math.round(change))}%`,
      trend: isPositive ? "up" : "down"
    };
  };

  const fetchStats = async (type: 'daily' | 'weekly' | 'monthly') => {
    setLoading(true);
    setError(null);
    try {
      const token = await SecureStorage.getItemAsync('token');
      const resp = await fetch(`${BASE_URL}/Stats?type=${type}`, {
        method: 'GET',  
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      console.log("Response status:", resp);

  
      if (!resp.ok) {
        throw new Error(`HTTP error! status: ${resp.status}`);
      }

      const data = await resp.json();
      console.log("Fetched stats:", data);
      if (data.Status) {
        setStats(data);
      } else {
        throw new Error('Failed to fetch stats');
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('in stats')
    fetchStats(period);
  }, [period]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={THEME_COLOR} />
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, styles.errorContainer]}>
        <AlertTriangle size={48} color={THEME_COLOR} />
        <Text style={styles.errorText}>Failed to load dashboard data</Text>
        <Text style={styles.errorSubText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => fetchStats(period)}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <View style={styles.periodSelector}>
          {periodOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.periodOption,
                period === option.id && styles.periodOptionActive
              ]}
              onPress={() => setPeriod(option.id as 'daily' | 'weekly' | 'monthly')}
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
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.metricsContainer}>
          <DashboardMetricCard
            title="Total Users"
            value={stats?.current.users.toString() || "0"}
            change={stats ? formatChangeText(stats.current.users, stats.previous.users).value : "0%"}
            trend={stats ? formatChangeText(stats.current.users, stats.previous.users).trend : "up"}
            icon={<Users size={20} color="#FFFFFF" />}
            color={THEME_COLOR_DARK}
          />
          
          <DashboardMetricCard
            title="Active Drivers"
            value={stats?.current.drivers.toString() || "0"}
            change={stats ? formatChangeText(stats.current.drivers, stats.previous.drivers).value : "0%"}
            trend={stats ? formatChangeText(stats.current.drivers, stats.previous.drivers).trend : "up"}
            icon={<Car size={20} color="#FFFFFF" />}
            color={THEME_COLOR}
          />
          
          <DashboardMetricCard
            title={period === 'daily' ? 'Rides Today' : period === 'weekly' ? 'Rides This Week' : 'Rides This Month'}
            value={stats?.current.rides.toString() || "0"}
            change={stats ? formatChangeText(stats.current.rides, stats.previous.rides).value : "0%"}
            trend={stats ? formatChangeText(stats.current.rides, stats.previous.rides).trend : "up"}
            icon={<Calendar size={20} color="#FFFFFF" />}
            color={THEME_COLOR_LIGHT}
          />
          
          <DashboardMetricCard
            title="Revenue"
            value={`$${stats?.current.revenue.toLocaleString() || "0"}`}
            change={stats ? formatChangeText(stats.current.revenue, stats.previous.revenue).value : "0%"}
            trend={stats ? formatChangeText(stats.current.revenue, stats.previous.revenue).trend : "up"}
            icon={<CreditCard size={20} color="#FFFFFF" />}
            color={THEME_COLOR_DARK}
          />
        </View>
        
        <View style={styles.alertsContainer}>
          <Text style={styles.sectionTitle}>Alerts</Text>
          
          <View style={styles.alertsGrid}>
            <DashboardAlertCard
              title="System Performance"
              description="Server load is at 85% capacity during peak hours"
              severity="medium"
              icon={<TrendingUp size={24} color={THEME_COLOR_LIGHT} />}
            />
            
            <DashboardAlertCard
              title="Driver Shortage"
              description="Downtown area needs more drivers from 5-7PM"
              severity="high"
              icon={<Car size={24} color={THEME_COLOR_DARK} />}
            />
            
            <DashboardAlertCard
              title="Payment Issues"
              description="15 drivers reported delayed payments"
              severity="medium"
              icon={<CreditCard size={24} color={THEME_COLOR_LIGHT} />}
            />
            
            <DashboardAlertCard
              title="User Complaints"
              description="5 unresolved complaints need attention"
              severity="low"
              icon={<AlertTriangle size={24} color={THEME_COLOR} />}
            />
          </View>
        </View>
        
        <View style={styles.chartsContainer}>
          <Text style={styles.sectionTitle}>Analytics</Text>
          
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Rides Overview</Text>
            <LineChart
              data={ridesChartData}
              width={width - 48}
              height={220}
              chartConfig={{
                backgroundColor: '#FFFFFF',
                backgroundGradientFrom: '#FFFFFF',
                backgroundGradientTo: '#FFFFFF',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(250, 18, 145, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(117, 117, 117, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: THEME_COLOR,
                },
              }}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          </View>
          
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Weekly Revenue</Text>
            <LineChart
              data={revenueChartData}
              width={width - 48}
              height={220}
              chartConfig={{
                backgroundColor: '#FFFFFF',
                backgroundGradientFrom: '#FFFFFF',
                backgroundGradientTo: '#FFFFFF',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(196, 0, 106, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(117, 117, 117, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: THEME_COLOR_DARK,
                },
              }}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          </View>
          
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Ride Types Distribution</Text>
            <PieChart
              data={pieChartData}
              width={width - 48}
              height={220}
              chartConfig={{
                backgroundColor: '#FFFFFF',
                backgroundGradientFrom: '#FFFFFF',
                backgroundGradientTo: '#FFFFFF',
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor={"population"}
              backgroundColor={"transparent"}
              paddingLeft={"15"}
              center={[10, 0]}
              absolute
            />
          </View>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
  },
  periodOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#F0F0F0',
  },
  periodOptionActive: {
    backgroundColor: THEME_COLOR,
  },
  periodOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
  },
  periodOptionTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: THEME_COLOR_DARK,
    marginBottom: 16,
  },
  alertsContainer: {
    marginBottom: 24,
  },
  alertsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  chartsContainer: {
    marginBottom: 24,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME_COLOR_DARK,
    marginBottom: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#757575',
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: THEME_COLOR,
    marginTop: 16,
    textAlign: 'center',
  },
  errorSubText: {
    fontSize: 14,
    color: '#757575',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: THEME_COLOR,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});