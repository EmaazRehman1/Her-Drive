import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions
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

const { width } = Dimensions.get('window');

export default function AdminDashboardScreen() {
  const [period, setPeriod] = useState('daily');
  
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
        color: (opacity = 1) => `rgba(52, 199, 89, ${opacity})`,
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
        color: (opacity = 1) => `rgba(20, 126, 251, ${opacity})`,
        strokeWidth: 2
      }
    ],
    legend: ["Revenue"]
  };
  
  const pieChartData = [
    {
      name: "Standard",
      population: 65,
      color: "#147EFB",
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    },
    {
      name: "Premium",
      population: 25,
      color: "#34C759",
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    },
    {
      name: "XL",
      population: 10,
      color: "#FFCC00",
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    }
  ];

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
              onPress={() => setPeriod(option.id)}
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
            value="12,875"
            change="+12%"
            trend="up"
            icon={<Users size={20} color="#FFFFFF" />}
            color="#147EFB"
          />
          
          <DashboardMetricCard
            title="Active Drivers"
            value="867"
            change="+5%"
            trend="up"
            icon={<Car size={20} color="#FFFFFF" />}
            color="#34C759"
          />
          
          <DashboardMetricCard
            title="Rides Today"
            value="3,241"
            change="+18%"
            trend="up"
            icon={<Calendar size={20} color="#FFFFFF" />}
            color="#FFCC00"
          />
          
          <DashboardMetricCard
            title="Revenue"
            value="$28,450"
            change="-3%"
            trend="down"
            icon={<CreditCard size={20} color="#FFFFFF" />}
            color="#FF9500"
          />
        </View>
        
        <View style={styles.alertsContainer}>
          <Text style={styles.sectionTitle}>Alerts</Text>
          
          <View style={styles.alertsGrid}>
            <DashboardAlertCard
              title="System Performance"
              description="Server load is at 85% capacity during peak hours"
              severity="medium"
              icon={<TrendingUp size={24} color="#FF9500" />}
            />
            
            <DashboardAlertCard
              title="Driver Shortage"
              description="Downtown area needs more drivers from 5-7PM"
              severity="high"
              icon={<Car size={24} color="#FF3B30" />}
            />
            
            <DashboardAlertCard
              title="Payment Issues"
              description="15 drivers reported delayed payments"
              severity="medium"
              icon={<CreditCard size={24} color="#FF9500" />}
            />
            
            <DashboardAlertCard
              title="User Complaints"
              description="5 unresolved complaints need attention"
              severity="low"
              icon={<AlertTriangle size={24} color="#34C759" />}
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
                color: (opacity = 1) => `rgba(52, 199, 89, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(117, 117, 117, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: '#34C759',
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
                color: (opacity = 1) => `rgba(20, 126, 251, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(117, 117, 117, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: '#147EFB',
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
    backgroundColor: '#34C759',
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
    color: '#212121',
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
    color: '#212121',
    marginBottom: 16,
  },
});