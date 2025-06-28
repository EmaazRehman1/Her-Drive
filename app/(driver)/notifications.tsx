import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  Switch
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { 
  Bell, 
  DollarSign, 
  Users, 
  MapPin, 
  Clock,
  AlertCircle,
  CheckCircle,
  Megaphone
} from 'lucide-react-native';
import { format } from 'date-fns';
import { NotificationItem } from '@/components/driver/NotificationItem';

// Sample notification data
const notificationsData = [
  {
    id: '1',
    title: 'New Promotion Available',
    message: 'Drive during peak hours (5PM-9PM) today and earn 1.5x more!',
    date: '2025-05-10T12:30:00',
    read: false,
    type: 'promotion',
  },
  {
    id: '2',
    title: 'Payment Processed',
    message: 'Your weekly earnings of $458.75 have been transferred to your account.',
    date: '2025-05-09T15:45:00',
    read: true,
    type: 'payment',
  },
  {
    id: '3',
    title: 'High Demand Alert',
    message: 'There\'s high demand in the Downtown area right now. Go online to earn more!',
    date: '2025-05-09T08:20:00',
    read: false,
    type: 'demand',
  },
  {
    id: '4',
    title: '5-Star Rating Received',
    message: 'You received a 5-star rating from Michael B. "Great service and friendly conversation!"',
    date: '2025-05-08T19:10:00',
    read: true,
    type: 'rating',
  },
  {
    id: '5',
    title: 'Account Verification Successful',
    message: 'Your account documents have been verified. You can now accept all ride types.',
    date: '2025-05-07T10:05:00',
    read: true,
    type: 'account',
  },
  {
    id: '6',
    title: 'System Maintenance',
    message: 'RideZen will undergo scheduled maintenance on May 15 from 2AM-4AM. Service may be interrupted.',
    date: '2025-05-06T14:30:00',
    read: true,
    type: 'system',
  },
];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(notificationsData);
  const [filter, setFilter] = useState('all');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  
  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
  ];
  
  const getFilteredNotifications = () => {
    if (filter === 'unread') {
      return notifications.filter(item => !item.read);
    }
    return notifications;
  };
  
  const markAsRead = (id:any) => {
    setNotifications(
      notifications.map(item => 
        item.id === id ? { ...item, read: true } : item
      )
    );
  };
  
  const markAllAsRead = () => {
    setNotifications(
      notifications.map(item => ({ ...item, read: true }))
    );
  };
  
  const getUnreadCount = () => {
    return notifications.filter(item => !item.read).length;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.headerActions}>
          {getUnreadCount() > 0 && (
            <TouchableOpacity 
              style={styles.markAllReadButton}
              onPress={markAllAsRead}
            >
              <Text style={styles.markAllReadText}>Mark all as read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <View style={styles.notificationSettings}>
        <View style={styles.settingItem}>
          <Bell size={20} color="#FFCC00" />
          <Text style={styles.settingText}>Push Notifications</Text>
          <Switch
            trackColor={{ false: "#E0E0E0", true: "#34C759" }}
            thumbColor={"#FFFFFF"}
            ios_backgroundColor="#E0E0E0"
            onValueChange={() => setNotificationsEnabled(!notificationsEnabled)}
            value={notificationsEnabled}
          />
        </View>
      </View>
      
      <View style={styles.filtersContainer}>
        {filterOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.filterButton,
              filter === option.id && styles.filterButtonActive
            ]}
            onPress={() => setFilter(option.id)}
          >
            <Text 
              style={[
                styles.filterText,
                filter === option.id && styles.filterTextActive
              ]}
            >
              {option.label}
              {option.id === 'unread' && getUnreadCount() > 0 && ` (${getUnreadCount()})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <FlatList
        data={getFilteredNotifications()}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            onPress={() => markAsRead(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Bell size={48} color="#E0E0E0" />
            <Text style={styles.emptyStateText}>No notifications</Text>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  markAllReadButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFF8E1',
  },
  markAllReadText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFCC00',
  },
  notificationSettings: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    color: '#212121',
    marginLeft: 12,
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
    backgroundColor: '#FFCC00',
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
    marginTop: 12,
  },
});