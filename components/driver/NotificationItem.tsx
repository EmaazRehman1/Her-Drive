import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { 
  Bell, 
  DollarSign, 
  Users, 
  MapPin, 
  AlertTriangle,
  CheckCircle,
  Megaphone
} from 'lucide-react-native';

interface NotificationItemProps {
  notification: {
    id: string;
    title: string;
    message: string;
    date: string;
    read: boolean;
    type: 'promotion' | 'payment' | 'demand' | 'rating' | 'account' | 'system';
  };
  onPress: () => void;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps | any) {
  const getIcon = () => {
    switch (notification.type) {
      case 'promotion':
        return <Megaphone size={20} color="#FFCC00" />;
      case 'payment':
        return <DollarSign size={20} color="#34C759" />;
      case 'demand':
        return <MapPin size={20} color="#147EFB" />;
      case 'rating':
        return <Users size={20} color="#FF9500" />;
      case 'account':
        return <CheckCircle size={20} color="#34C759" />;
      case 'system':
        return <AlertTriangle size={20} color="#FF3B30" />;
      default:
        return <Bell size={20} color="#757575" />;
    }
  };

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        !notification.read && styles.unread
      ]}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        {getIcon()}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.date}>
          {format(new Date(notification.date), 'MMM d, h:mm a')}
        </Text>
      </View>
      
      {!notification.read && <View style={styles.unreadIndicator} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  unread: {
    backgroundColor: '#F8F8F8',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
    lineHeight: 20,
  },
  date: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#147EFB',
    marginLeft: 12,
    alignSelf: 'center',
  },
});