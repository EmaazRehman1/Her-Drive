import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Car, User, ShieldCheck } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/hooks/useAuth';
import { useLocalSearchParams } from 'expo-router';
type RegistrationData = {
  name: string;
  email: string;
  phone: string;
  cnic: string;
  password: string;
  role: 'passenger' | 'driver' | 'admin';
};
export default function RoleSelectionScreen() {
  const router = useRouter();
  const { setUserRole } = useAuth();
   const { userData } = useLocalSearchParams();
    const {register } = useAuth();      
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelection =async (role: 'passenger' | 'driver' | 'admin') => {
    setUserRole(role);
    try {
    setIsLoading(true);
    
    // Create a new combined object explicitly
    const registrationData = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      cnic: userData.cnic,
      password: userData.password,
      role: role
    };

    await register(registrationData);
    
  } catch (e: any) {
    setError(e.message || 'Registration failed');
  } finally {
    setIsLoading(false);
  }
    
    // switch (role) {
    //   case 'passenger':
    //     router.replace('/(passenger)/');
    //     break;
    //   case 'driver':
    //     router.replace('/(driver)/');
    //     break;
    //   case 'admin':
    //     router.replace('/(admin)/');
    //     break;
    // }
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.title}>Choose Your Role</Text>
        <Text style={styles.subtitle}>Select how you want to use RideZen</Text>

        <View style={styles.rolesContainer}>
          {/* Passenger Role Card */}
          <TouchableOpacity 
            style={styles.roleCard}
            onPress={() => handleRoleSelection('passenger')}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <User size={32} color="#147EFB" />
            </View>
            <Text style={styles.roleTitle}>Passenger</Text>
            <Text style={styles.roleDescription}>
              Book rides, track your journey, and manage your travel history
            </Text>
          </TouchableOpacity>

          {/* Driver Role Card */}
          <TouchableOpacity 
            style={styles.roleCard}
            onPress={() => handleRoleSelection('driver')}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#FFF8E1' }]}>
              <Car size={32} color="#FFCC00" />
            </View>
            <Text style={styles.roleTitle}>Driver</Text>
            <Text style={styles.roleDescription}>
              Accept ride requests, navigate to destinations, and track earnings
            </Text>
          </TouchableOpacity>

          {/* Admin Role Card */}
          {/* <TouchableOpacity 
            style={styles.roleCard}
            onPress={() => handleRoleSelection('admin')}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
              <ShieldCheck size={32} color="#34C759" />
            </View>
            <Text style={styles.roleTitle}>Admin</Text>
            <Text style={styles.roleDescription}>
              Manage users, monitor rides, and analyze platform data
            </Text>
          </TouchableOpacity> */}
        </View>
      </View>

      <Image
        source={{ uri: 'https://images.pexels.com/photos/1178448/pexels-photo-1178448.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2' }}
        style={styles.backgroundImage}
        contentFit="cover"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop:10,
  },
  backgroundImage: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    opacity: 0.3,
    zIndex: -1,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 40,
  },
  rolesContainer: {
    gap: 16,
  },
  roleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
});