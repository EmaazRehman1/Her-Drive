import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Modal, TouchableOpacity, Image, ScrollView, Alert, KeyboardAvoidingView } from 'react-native';
import OTPTextView from 'react-native-otp-textinput';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';
import { BASE_URL } from '@/env';

const FemaleVerification = () => {
  const [email, setEmail] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [token, setToken] = useState('');
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const router = useRouter();

  const pickImage = async () => {
    let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Permission required', 'We need access to your photos to verify your identity.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };


  const takePhoto = async () => {
    // Request camera permissions
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert(
        'Permission required',
        'We need access to your camera to verify your identity.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setError(''); // Clear any previous errors
    }
  };

  const verifyFemale = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create FormData object
      let formData: any = new FormData();
      formData.append('image', {
        uri: selectedImage,
        name: 'verification.jpg',
        type: 'image/jpeg'
      });

      const response = await fetch('https://ce4efcb27135.ngrok-free.app/detect_gender', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Verification failed');
      }

      // Check if any face is detected as male
      const hasMale = data.result.some((face: any) => face.gender === 'male');
      if (hasMale) {
        throw new Error('Male face detected. Only females can register.');
      }

      // Check if female face is detected
      const hasFemale = data.result.some((face: any) => face.gender === 'female');
      if (!hasFemale) {
        throw new Error('No female face detected. Please upload a clear photo of your face.');
      }

      setVerificationResult(data);
      setShowVerificationModal(true);

    } catch (err: any) {
      setError(err.message);
      console.error('Verification error:', err);
    } finally {
      setIsLoading(false);
    }
  };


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

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          const text = await response.text();
          throw new Error(text || 'Failed to send OTP');
        }
        throw new Error(errorData.Message || 'Failed to send OTP');
      }

      const data = await response.json();
      console.log('OTP Send Response:', data);

      if (!data.Status) {
        throw new Error(data.Message || 'Failed to send OTP');
      }

      setShowOtpModal(true);

    } catch (err: any) {
      console.error('Error sending OTP:', err);
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const Verify = async () => {
    if (otp.length < 4) {
      setError('Please enter a valid OTP');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/otp/validateOTP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp: Number(otp) }),
      });

      const data = await response.json();
      console.log('OTP Verification Response:', data);

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'OTP verification failed');
      }

      await SecureStore.setItemAsync('verificationToken', data.accessToken);
      await SecureStore.setItemAsync('userEmail', email);

      // After OTP verification, show female verification
      setShowOtpModal(false);
      setShowVerificationModal(true);

    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const completeRegistration = () => {
    router.replace('/register');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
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
            ) : (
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

        {/* OTP Verification Modal */}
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
                {isLoading ? (
                  <Text style={styles.buttonText}>Verifying...</Text>
                ) : (
                  <Text style={styles.buttonText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Female Verification Modal */}

        <Modal
          visible={showVerificationModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowVerificationModal(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalBox}>
              <Text style={styles.otpHeader}>Female Verification</Text>
              <Text style={styles.otpSubText}>Please take a clear photo of your face for verification</Text>

              {selectedImage ? (
                <>
                  <Image
                    source={{ uri: selectedImage }}
                    style={styles.verificationImage}
                  />
                  {verificationResult && (
                    <View style={styles.verificationResult}>
                      <Text style={styles.verificationText}>
                        Status: <Text style={styles.successText}>
                          {verificationResult.result[0].gender === 'female' ? 'Verified Female' : 'Verification Failed'}
                        </Text>
                      </Text>
                      <Text style={styles.verificationText}>
                        Confidence: {Math.round(verificationResult.result[0].genderProbability * 100)}%
                      </Text>
                      <Text style={styles.verificationText}>
                        Age: {verificationResult.result[0].age} years
                      </Text>
                    </View>
                  )}
                </>
              ) : (
                <View style={styles.placeholderContainer}>
                  {/* <Image
                    source={require('@/assets/images/camera-placeholder.png')}
                    style={styles.cameraIcon}
                  /> */}
                  <Text style={styles.placeholderText}>No photo taken yet</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.secondaryButton, styles.uploadButton]}
                onPress={takePhoto}
              >
                <Text style={styles.secondaryButtonText}>
                  {selectedImage ? 'Retake Photo' : 'Take Photo'}
                </Text>
              </TouchableOpacity>

              {error && (
                <Text style={styles.errorText}>{error}</Text>
              )}

              {selectedImage && !verificationResult && (
                <TouchableOpacity
                  style={[styles.primaryButton, styles.verifyButton]}
                  onPress={verifyFemale}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Text style={styles.buttonText}>Verifying...</Text>
                  ) : (
                    <Text style={styles.buttonText}>Verify Identity</Text>
                  )}
                </TouchableOpacity>
              )}

              {verificationResult && verificationResult.result[0].gender === 'female' && (
                <TouchableOpacity
                  style={[styles.primaryButton, styles.verifyButton]}
                  onPress={completeRegistration}
                >
                  <Text style={styles.buttonText}>Continue to Registration</Text>
                </TouchableOpacity>
              )}

              {verificationResult && verificationResult.result[0].gender !== 'female' && (
                <TouchableOpacity
                  style={[styles.primaryButton, styles.verifyButton, { backgroundColor: '#ff4444' }]}
                  onPress={() => {
                    setSelectedImage(null);
                    setVerificationResult(null);
                  }}
                >
                  <Text style={styles.buttonText}>Try Again</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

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
  secondaryButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#fa1291',
  },
  secondaryButtonText: {
    color: '#fa1291',
    fontSize: 16,
    fontWeight: 'bold',
  },
  verifyButton: {
    marginTop: 30,
  },
  uploadButton: {
    marginTop: 20,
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
  verificationImage: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    borderRadius: 10,
    marginVertical: 20,
  },
  placeholderContainer: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    marginVertical: 20,
  },
  placeholderText: {
    color: '#999',
  },
  verificationResult: {
    marginVertical: 15,
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
  },
  verificationText: {
    fontSize: 16,
    marginBottom: 5,
    textAlign: 'center',
  },
  successText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});

export default FemaleVerification;