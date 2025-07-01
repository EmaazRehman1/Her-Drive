import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Car, User, ShieldCheck, ArrowLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/hooks/useAuth';
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { BASE_URL } from '@/env';
import { set } from 'date-fns';
import ApprovalPendingScreen from '@/components/ApprovalPendingScreen';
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
  const { register } = useAuth();
  const [showScreen,setShowScreen]=useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelection = async (role: 'passenger' | 'driver' | 'admin') => {
    try {
      setError('');
      setIsLoading(true);
      setUserRole(role);
      console.log(userData)
      // Parse the userData if it's a string
      const userDataObj = typeof userData === 'string' ? JSON.parse(userData) : userData;

      const registrationData = {
        username: userDataObj.name,
        email: userDataObj.email,
        phone: userDataObj.phone,
        cnic: userDataObj.cnic,
        password: userDataObj.password,
        role: role, // Make sure the role is included here
      };

      const verificationToken = await SecureStore.getItemAsync('verificationToken');
      if (!verificationToken) {
        throw new Error('Verification token not found');
      }

      console.log(verificationToken)
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${verificationToken}`,
        },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();
      console.log('Registration Response:', data);

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Registration failed');
      }
      setShowScreen(true)
      // if (data.accessToken) {
      //   await SecureStore.setItemAsync('accessToken', data.accessToken);
      //   await SecureStore.setItemAsync('user', JSON.stringify(data.data));
      // }
      // Navigate to respective dashboard based on role
      // const routes = {
      //   passenger: '/(passenger)/',
      //   driver: '/(driver)/',
      //   admin: '/(admin)/',
      // };

      // router.replace(routes[role]);
    } catch (e: any) {
      setError(e.message);
      console.error('Registration error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#147EFB" />
        <Text style={styles.loadingText}>Setting up your account...</Text>
      </SafeAreaView>
    );
  }

  return (
    <>
      {showScreen ? (
        <ApprovalPendingScreen/>
      ):(

        <ScrollView style={styles.container}>
        <StatusBar style="dark" />
        
        <View style={styles.content}>
        <Text style={styles.title}>Choose Your Role</Text>
        <Text style={styles.subtitle}>Select how you want to use RideZen</Text>
        
        {error && (
          <View style={{
            alignItems: 'center',
            marginVertical: 20,
            paddingHorizontal: 16
          }}>
          {/* Error Message */}
          <Text style={{
            color: 'red',
            fontWeight: 'bold',
            fontSize: 16,
            textAlign: 'center',
            width: '100%',
            marginBottom: 20
          }}>
          {error}
          </Text>
          
          <TouchableOpacity
          onPress={() => router.replace('/login')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderRadius: 8,
            backgroundColor: '#F5F5F5'
          }}
          activeOpacity={0.7}
          >
          <ArrowLeft size={20} color="#147EFB" strokeWidth={2.5} />
          <Text style={{
            color: '#147EFB',
            fontWeight: '600',
            marginLeft: 8,
            fontSize: 15
          }}>
          Go Back
          </Text>
          </TouchableOpacity>
          </View>
        )}
        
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
      source={require('@/assets/images/icon.png')}
      style={styles.backgroundImage}
      contentFit="cover"
      />
      
      </ScrollView>
    )}
    </>

    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: 10,
  },
  backgroundImage: {
    // position: 'absolute',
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
    // marginBottom: 40,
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
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#212121',
  },
});