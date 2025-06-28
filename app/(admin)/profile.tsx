import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Image,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  User,
  CreditCard,
  Settings,
  Shield,
  MessageSquare,
  HelpCircle,
  LogOut,
  ChevronRight,
  Star,
  Car,
  Users,
  ShieldCheck
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { Link, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';


export default function ProfileScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  

  const { logout, getStoredUser } = useAuth();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData:any = await SecureStore.getItemAsync("user");
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        onPress: () => logout(),
        style: 'destructive',
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#147EFB" />
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load user data</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={() => router.replace('/(auth)/login')}
          >
            <Text style={styles.retryButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderRoleBadge = () => {
    let icon, color, text;
    
    switch(user.role) {
      case 'admin':
        icon = <ShieldCheck size={16} color="#FFFFFF" />;
        color = '#FF3B30';
        text = 'Admin';
        break;
      case 'driver':
        icon = <Car size={16} color="#FFFFFF" />;
        color = '#147EFB';
        text = 'Driver';
        break;
      default: // passenger
        icon = <Users size={16} color="#FFFFFF" />;
        color = '#34C759';
        text = 'Passenger';
    }

    return (
      <View style={[styles.roleBadge, { backgroundColor: color }]}>
        {icon}
        <Text style={styles.roleBadgeText}>{text}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileSection}>
          <Image
            source={{
              uri: user.photoURL || 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=600',
            }}
            style={styles.profileImage}
          />
          <View style={styles.profileInfo}>
            <View style={styles.nameAndBadge}>
              <Text style={styles.profileName}>
                {user.username || 'User'}
              </Text>
              {renderRoleBadge()}
            </View>
            <Text style={styles.profileEmail}>{user.email}</Text>
            {user.role === 'driver' && (
              <View style={styles.ratingContainer}>
                <Text style={styles.ratingLabel}>Your Rating:</Text>
                <View style={styles.starsContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      color={star <= (user.rating || 4.8) ? '#FFCC00' : '#E0E0E0'}
                      fill={star <= (user.rating || 4.8) ? '#FFCC00' : 'transparent'}
                    />
                  ))}
                </View>
                <Text style={styles.ratingValue}>{user.rating?.toFixed(1) || '4.8'}</Text>
              </View>
            )}
          </View>
          {/* <Link href="/profile/edit" asChild>
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </Link> */}
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Account</Text>

          <Link href="/profile/personal-info" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconContainer}>
                <User size={20} color="#147EFB" />
              </View>
              <Text style={styles.menuText}>Personal Information</Text>
              <ChevronRight size={20} color="#9E9E9E" />
            </TouchableOpacity>
          </Link>

          <Link href="/profile/payment" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconContainer}>
                <CreditCard size={20} color="#FFCC00" />
              </View>
              <Text style={styles.menuText}>Payment Methods</Text>
              <ChevronRight size={20} color="#9E9E9E" />
            </TouchableOpacity>
          </Link>

          <Link href="/profile/security" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconContainer}>
                <Shield size={20} color="#34C759" />
              </View>
              <Text style={styles.menuText}>Security</Text>
              <ChevronRight size={20} color="#9E9E9E" />
            </TouchableOpacity>
          </Link>
        </View>

        {user.role === 'driver' && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Driver</Text>
            
            <Link href="/driver/vehicle" asChild>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <Car size={20} color="#757575" />
                </View>
                <Text style={styles.menuText}>Vehicle Information</Text>
                <ChevronRight size={20} color="#9E9E9E" />
              </TouchableOpacity>
            </Link>

            <Link href="/driver/earnings" asChild>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <CreditCard size={20} color="#34C759" />
                </View>
                <Text style={styles.menuText}>Earnings</Text>
                <ChevronRight size={20} color="#9E9E9E" />
              </TouchableOpacity>
            </Link>
          </View>
        )}

        {user.role === 'admin' && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Admin</Text>
            
            <Link href="/admin/dashboard" asChild>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <ShieldCheck size={20} color="#FF3B30" />
                </View>
                <Text style={styles.menuText}>Admin Dashboard</Text>
                <ChevronRight size={20} color="#9E9E9E" />
              </TouchableOpacity>
            </Link>

            <Link href="/admin/users" asChild>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <Users size={20} color="#147EFB" />
                </View>
                <Text style={styles.menuText}>Manage Users</Text>
                <ChevronRight size={20} color="#9E9E9E" />
              </TouchableOpacity>
            </Link>
          </View>
        )}

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.menuItem}>
            <View style={styles.menuIconContainer}>
              <MessageSquare size={20} color="#FF9500" />
            </View>
            <Text style={styles.menuText}>Notifications</Text>
            <Switch
              trackColor={{ false: '#E0E0E0', true: '#34C759' }}
              thumbColor={'#FFFFFF'}
              ios_backgroundColor="#E0E0E0"
              onValueChange={() => setNotifications(!notifications)}
              value={notifications}
            />
          </View>

          <View style={styles.menuItem}>
            <View style={styles.menuIconContainer}>
              <Settings size={20} color="#757575" />
            </View>
            <Text style={styles.menuText}>Dark Mode</Text>
            <Switch
              trackColor={{ false: '#E0E0E0', true: '#34C759' }}
              thumbColor={'#FFFFFF'}
              ios_backgroundColor="#E0E0E0"
              onValueChange={() => setDarkMode(!darkMode)}
              value={darkMode}
            />
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Support</Text>

          <Link href="/support/help" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconContainer}>
                <HelpCircle size={20} color="#147EFB" />
              </View>
              <Text style={styles.menuText}>Help Center</Text>
              <ChevronRight size={20} color="#9E9E9E" />
            </TouchableOpacity>
          </Link>

          <Link href="/support/contact" asChild>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconContainer}>
                <MessageSquare size={20} color="#FFCC00" />
              </View>
              <Text style={styles.menuText}>Contact Support</Text>
              <ChevronRight size={20} color="#9E9E9E" />
            </TouchableOpacity>
          </Link>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#FF3B30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>HerDrive v1.0.0</Text>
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212121',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 16,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  nameAndBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginRight: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#757575',
    marginBottom: true ? 8 : 0,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 14,
    color: '#757575',
    marginRight: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 4,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  editButton: {
    backgroundColor: '#147EFB',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  sectionContainer: {
    marginBottom: 24,
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#212121',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: '#FFF1F0',
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
    marginLeft: 8,
  },
  version: {
    textAlign: 'center',
    fontSize: 14,
    color: '#9E9E9E',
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
  },
  retryButton: {
    backgroundColor: '#147EFB',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
});