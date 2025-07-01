import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import OTPTextView from 'react-native-otp-textinput';
import { useRouter } from 'expo-router';
import { set } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '@/env';
const Otp = () => {
  const [email, setEmail] = useState<any>('');
  const [showOtpModal, setShowOtpModal] = useState<any>(false);
  const [otp, setOtp] = useState<any>('');
  const [error, setError] = useState<any>('');
  const [isLoading, setIsLoading] = useState<any>(false);
  const router = useRouter();
 const [isVerifying, setIsVerifying] = useState<any>(false);
const [token,setToken] = useState<any>('');
const {sendOtp,verifyOtp} = useAuth();


const handleEmailSubmit = async () => {
  setIsLoading(true);
  setError('');
  if (!email) {
    setError('Please enter your email');
    setIsLoading(false);
    return;
  }
  try {
    const response = await fetch(`${BASE_URL}/otp/sendOTP`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    // First check if the response is OK (status 200-299)
    if (!response.ok) {
      // Try to parse error response as JSON, fallback to text if that fails
      let errorData;
      try {
        errorData = await response.json();
      } catch (jsonError) {
        const text = await response.text();
        throw new Error(text || 'Failed to send OTP');
      }
      throw new Error(errorData.Message || 'Failed to send OTP');
    }

    // If response is OK, parse as JSON
    const data = await response.json();
    console.log('OTP Send Response:', data);
    
    if (!data.Status) {
      throw new Error(data.Message || 'Failed to send OTP');
    }

    setShowOtpModal(true);

  } catch (err: any) {
    console.error('Error sending OTP:', err);
    setError(err.message || 'Failed to send OTP');
    throw err;
  } finally {
    setIsLoading(false);
  }
};

   const Verify = async () => {
     if(otp.length < 4) {
       setError('Please enter a valid OTP');
        return;
     }
       console.log(otp)
       
       setIsLoading(true);
    console.log(email)
      try {
        const response = await fetch(`${BASE_URL}/otp/validateOTP`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, otp:Number(otp) }),
        });
  
        const data = await response.json();
        console.log('OTP Verification Response:', data);
  
        if (!response.ok || !data.Status) {
          throw new Error(data.Message || 'OTP verification failed');
        }
          await SecureStore.setItemAsync('verificationToken', data.accessToken);
          await SecureStore.setItemAsync('userEmail', email);
          router.replace('/register')

      } catch (err: any) {
        setError(err.message || 'OTP verification failed');
        throw err;
      } finally {
        setIsLoading(false);
      }
    };
    return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Image 
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
          />
          <Text style={styles.headerText}>Register to HerDrive</Text>
          <Text style={styles.subHeader}>Your safety is our priority.</Text>        
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Enter your email to continue</Text>
          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}
          <TextInput
            style={styles.input}
            placeholder="example@email.com"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleEmailSubmit}
          >
            {isLoading ? (
              <Text style={styles.buttonText}>Sending...</Text>
            ):(
              <Text style={styles.buttonText}>Send OTP</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity>
              <Text style={styles.footerLink} onPress={() => router.push('/login')}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Modal
          visible={showOtpModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowOtpModal(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalBox}>
              <Text style={styles.otpHeader}>Verify Your Email</Text>
              <Text style={styles.otpSubText}>We've sent a 4-digit code to {email}</Text>
              
              <OTPTextView
                handleTextChange={setOtp}
                inputCount={4}
                keyboardType="numeric"
                tintColor={'#fa1291'}
                offTintColor="#E0E0E0"
                containerStyle={styles.otpContainer}
                textInputStyle={styles.otpInput}
              />
              
              {error && (
                <Text style={styles.errorText}>{error}</Text>
              )}
              <TouchableOpacity 
                style={[styles.primaryButton, styles.verifyButton]}
                onPress={Verify}
              >
                { isLoading ? (
                  <Text style={styles.buttonText}>Verifying...</Text>
                ):(
                  <Text style={styles.buttonText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
};

export default Otp;
const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 15,
    borderRadius: 50,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fa1291',
    marginBottom: 5,
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
    color: '#555',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 20,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  errorText: {
    color: '#E94057',
    marginBottom: 10,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#fa1291',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  verifyButton: {
    marginTop: 30,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#666',
  },
  footerLink: {
    color: '#fa1291',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    backgroundColor: 'white',
    margin: 25,
    padding: 25,
    borderRadius: 15,
    elevation: 5,
  },
  otpHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#fa1291',
  },
  otpSubText: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  otpContainer: {
    marginBottom: 10,
    justifyContent: 'center',
  },
  otpInput: {
    borderBottomWidth: 2,
    borderColor: '#fa1291',
    color: '#333',
    fontSize: 18,
  },
  resendText: {
    color: '#fa1291',
    fontSize: 14,
  },
});
