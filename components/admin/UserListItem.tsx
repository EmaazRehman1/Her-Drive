import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ChevronRight, Car, User, Shield } from 'lucide-react-native';
import { format } from 'date-fns';

interface UserListItemProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    joinDate: string;
    rating: number;
    image: string;
  };
  onPress: () => void;
}

export function UserListItem({ user, onPress }: UserListItemProps) {
  const getRoleIcon = () => {
    switch (user.role) {
      case 'driver':
        return <Car size={14} color="#FFFFFF" />;
      case 'admin':
        return <Shield size={14} color="#FFFFFF" />;
      default:
        return <User size={14} color="#FFFFFF" />;
    }
  };

  const getRoleBadgeColor = () => {
    switch (user.role) {
      case 'driver':
        return '#FFCC00';
      case 'admin':
        return '#34C759';
      default:
        return '#147EFB';
    }
  };

  const getStatusColor = () => {
    switch (user.status) {
      case 'active':
        return '#34C759';
      case 'inactive':
        return '#FF3B30';
      case 'pending':
        return '#FFCC00';
      default:
        return '#9E9E9E';
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.userInfo}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: user.image }} style={styles.avatar} />
          <View 
            style={[
              styles.roleBadge,
              { backgroundColor: getRoleBadgeColor() }
            ]}
          >
            {getRoleIcon()}
          </View>
        </View>
        
        <View style={styles.details}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.metadata}>
            <View 
              style={[
                styles.statusIndicator,
                { backgroundColor: getStatusColor() }
              ]} 
            />
            <Text style={styles.statusText}>
              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            </Text>
            <Text style={styles.separator}>•</Text>
            <Text style={styles.joinDate}>
              Joined {format(new Date(user.joinDate), 'MMM d, yyyy')}
            </Text>
          </View>
        </View>
      </View>
      
      <ChevronRight size={20} color="#9E9E9E" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  userInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  roleBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#757575',
  },
  separator: {
    fontSize: 12,
    color: '#757575',
    marginHorizontal: 6,
  },
  joinDate: {
    fontSize: 12,
    color: '#757575',
  },
});