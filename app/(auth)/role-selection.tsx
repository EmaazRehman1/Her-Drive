import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Car, User, ShieldCheck, ArrowLeft, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/hooks/useAuth';
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { BASE_URL } from '@/env';
import ApprovalPendingScreen from '@/components/ApprovalPendingScreen';

type RegistrationData = {
  email: string;
  username: string;
  phone: string;
  cnic: string;
  rollNumber: string;
  department: string;
  password: string;
  role: 'passenger' | 'driver' | 'admin';
  carModel?: string;
  carColor?: string;
  licensePlate?: string;
};

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { setUserRole } = useAuth();
  const { userData } = useLocalSearchParams();
  const { register } = useAuth();
  const [showScreen, setShowScreen] = useState(false);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [carModel, setCarModel] = useState('');
  const [carColor, setCarColor] = useState('');
  const [licensePlate, setLicensePlate] = useState('');

  const handleRoleSelection = async (role: 'passenger' | 'driver' | 'admin') => {
    if (role === 'driver') {
      setShowDriverModal(true);
      return;
    }
    await registerUser(role);
  };

  const handleDriverSubmit = async () => {
    if (!carModel || !carColor || !licensePlate) {
      setError('Please fill all driver information fields');
      return;
    }
    setShowDriverModal(false);
    await registerUser('driver');
  };

  const registerUser = async (role: 'passenger' | 'driver' | 'admin') => {
    try {
      setError('');
      setIsLoading(true);
      setUserRole(role);
      
      const userDataObj = typeof userData === 'string' ? JSON.parse(userData) : userData;

      const registrationData: RegistrationData = {
        username: userDataObj.name,
        email: userDataObj.email,
        phone: userDataObj.phone,
        cnic: userDataObj.cnic,
        password: userDataObj.password,
        rollNumber: userDataObj.rollNumber,
        department: userDataObj.department,
        role: role,
      };

      if (role === 'driver') {
        registrationData.carModel = carModel;
        registrationData.carColor = carColor;
        registrationData.licensePlate = licensePlate;
      }

      const verificationToken = await SecureStore.getItemAsync('verificationToken');
      if (!verificationToken) {
        throw new Error('Verification token not found');
      }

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
      
      setShowScreen(true);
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
      ) : (
        <ScrollView style={styles.container}>
          <StatusBar style="dark" />
          
          <View style={styles.content}>
            <Text style={styles.title}>Choose Your Role</Text>
            <Text style={styles.subtitle}>Select how you want to use RideZen</Text>
            
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity
                  onPress={() => router.replace('/login')}
                  style={styles.goBackButton}
                  activeOpacity={0.7}
                >
                  <ArrowLeft size={20} color="#147EFB" strokeWidth={2.5} />
                  <Text style={styles.goBackText}>Go Back</Text>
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
            </View>
          </View>
          
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.backgroundImage}
            contentFit="cover"
          />

          {/* Driver Information Modal */}
          <Modal
            visible={showDriverModal}
            animationType="slide"
            transparent={true}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Driver Information</Text>
                  <TouchableOpacity onPress={() => setShowDriverModal(false)}>
                    <X size={24} color="#757575" />
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.inputLabel}>Car Model</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Toyota Corolla"
                  value={carModel}
                  onChangeText={setCarModel}
                />
                
                <Text style={styles.inputLabel}>Car Color</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Red"
                  value={carColor}
                  onChangeText={setCarColor}
                />
                
                <Text style={styles.inputLabel}>License Plate</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. ABC-123"
                  value={licensePlate}
                  onChangeText={setLicensePlate}
                />
                
                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleDriverSubmit}
                >
                  <Text style={styles.submitButtonText}>Submit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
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
  errorContainer: {
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 16
  },
  errorText: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
    width: '100%',
    marginBottom: 20
  },
  goBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5'
  },
  goBackText: {
    color: '#147EFB',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 15
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  inputLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#fa1291',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});