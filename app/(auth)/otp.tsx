import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import OTPTextView from 'react-native-otp-textinput';
import { useRouter } from 'expo-router';
import { set } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import * as SecureStore from 'expo-secure-store';
const Otp = () => {
  const [email, setEmail] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
 const [isVerifying, setIsVerifying] = useState(false);
const [token,setToken] = useState('');
const {sendOtp,verifyOtp} = useAuth();
//   const handleEmailSubmit = async() => {
//     if (email.includes('@')) {
//       try{
//         setIsLoading(true);
//         // const response=await fetch('https://herdrive.vercel.app/api/otp/sendOTP', {
//         //   method: 'POST',
//         //     headers: {
//         //         'Content-Type': 'application/json',
//         //     },
//         //     body: JSON.stringify({ email }),
//         // });
//         const response =await sendOtp(email);
//         // const data = await response.json();
//         // if (!response.ok) {
//         //   throw new Error(data.message || 'Failed to send OTP');
//         // }
//         console.log('OTP sent successfully:', data);

//       }catch(e){
//         console.error('Error sending OTP:', e);
//       }finally{
//         setIsLoading(false);
//       }
//       setShowOtpModal(true);
//       setError('');
//     } else {
//       setError('Please enter a valid email');
//       setEmail('');
//     }
//   };


//  const handleVerifyOtp = async () => {
//     if (otp.length !== 4) {
//       setError('Please enter a valid 4-digit OTP');
//       return;
//     }

//     setIsVerifying(true);
//     setError('');

//     try {
//       const response = await fetch('https://herdrive.vercel.app/api/otp/validateOTP', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email, otp }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || 'OTP verification failed');
//       }
//       setToken(data.accessToken);
//       // If verification is successful, navigate to role selection
//       router.push('/(auth)/register');
//       setShowOtpModal(false);
//     } catch (err: any) {
//       setError(err.message || 'Error verifying OTP');
//       console.error('Error verifying OTP:', err);
//     } finally {
//       setIsVerifying(false);
//     }
//   };

// const handleEmailSubmit = async () => {
//   if (email.includes('@')) {
//     try {
//       setIsLoading(true);
//       await sendOtp(email);
//       console.log('OTP sent successfully');
//       setShowOtpModal(true);
//       setError('');
//     } catch (e: any) {
//       console.error('Error sending OTP:', e);
//       setError(e.message || 'Failed to send OTP');
//     } finally {
//       setIsLoading(false);
//     //   setEmail(''); 
//       setError('');
//     }
//   } else {
//     setError('Please enter a valid email');
//     setEmail('');
//   }
// };
// const handleEmailSubmit = async () => {
//     setIsLoading(true);
//     // setError(null);

//     try {
//       const response = await fetch('https://herdrive.vercel.app/api/auth/sendOTP', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email }),
//       });
      
//       const data = await response.json();
//       console.log('OTP Send Response:', data);
//       if (!response.ok || !data.Status) {
//         throw new Error(data.Message || 'Failed to send OTP');
//       }
//         setShowOtpModal(true);

//     //   console.log('OTP sent successfully:', data);
//     //   setOtpSent(true);
//       // Store email temporarily for verification step
//       // await SecureStore.setItemAsync('pendingEmail', email);
//     } catch (err: any) {
//       setError(err.message || 'Failed to send OTP');
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   };

const handleEmailSubmit = async () => {
  setIsLoading(true);
  setError('');

  try {
    const response = await fetch('https://herdrive.vercel.app/api/auth/sendOTP', {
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
      setIsLoading(true);
    //   setError(null);
  
      try {
        const response = await fetch('https://herdrive.vercel.app/api/auth/validateOTP', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, otp }),
        });
  
        const data = await response.json();
        console.log('OTP Verification Response:', data);
  
        if (!response.ok || !data.Status) {
          throw new Error(data.Message || 'OTP verification failed');
        }
        // data.accessToken
          await SecureStore.setItemAsync('verificationToken', data.accessToken);
        // setOtpVerified(true);
        // Store verification token temporarily for registration step
        // if (data.accessToken) {
        //   await SecureStore.setItemAsync('verificationToken', data.accessToken);
        // }
      } catch (err: any) {
        setError(err.message || 'OTP verification failed');
        throw err;
      } finally {
        setIsLoading(false);
      }
    };


// const handleOtpSubmit = async () => {
//   try {
//     setIsLoading(true);
//     await verifyOtp(email, otp);
//     console.log('OTP verified successfully');
//     setError('');
 
//   } catch (e: any) {
//     console.error('Error verifying OTP:', e);
//     setError(e.message || 'Invalid OTP');
//   } finally {
//     setIsLoading(false);
//   }
// };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* <Image 
          source={require('./assets/herdrive-logo.png')} // Replace with your actual logo path
          style={styles.logo}
        /> */}
        <Text style={styles.headerText}>Register to HerDrive</Text>
        <Text style={styles.subHeader}>Your safety is our priority</Text>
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
                <Text style={styles.buttonText} >Send OTP</Text>

            )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity>
            <Text style={styles.footerLink} onPress={()=>router.push('/login')}>Login</Text>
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
            <Text style={styles.otpSubText}>We've sent a 6-digit code to {email}</Text>
            
            <OTPTextView
              handleTextChange={setOtp}
              inputCount={4}
              keyboardType="numeric"
              tintColor="#E94057"
              offTintColor="#ddd"
              containerStyle={styles.otpContainer}
              textInputStyle={styles.otpInput}
            />
            
            <TouchableOpacity style={styles.resendLink}>
              <Text style={styles.resendText}>Didn't receive code? Resend</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.primaryButton, styles.verifyButton]}
              onPress={Verify}
            >
              <Text style={styles.buttonText}>Verify & Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Otp;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 30,
    backgroundColor: '#FFF5F7'
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 15
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#147EFB',
    marginBottom: 5
  },
  subHeader: {
    fontSize: 16,
    color: '#666'
  },
  formContainer: {
    padding: 30
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
    color: '#555'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 20,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9'
  },
  errorText: {
    color: '#E94057',
    marginBottom: 10
  },
  primaryButton: {
    backgroundColor: '#147EFB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10
  },
  verifyButton: {
    marginTop: 30
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20
  },
  footerText: {
    color: '#666'
  },
  footerLink: {
    color: '#147EFB',
    fontWeight: 'bold'
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalBox: {
    backgroundColor: 'white',
    margin: 25,
    padding: 25,
    borderRadius: 15,
    elevation: 5
  },
  otpHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#147EFB'
  },
  otpSubText: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#666'
  },
  otpContainer: {
    marginBottom: 10
  },
  otpInput: {
    borderBottomWidth: 2,
    borderColor: '#147EFB',
    color: '#333',
    fontSize: 18
  },
  resendLink: {
    alignSelf: 'flex-end',
    marginBottom: 20
  },
  resendText: {
    color: '#147EFB',
    fontSize: 14
  }
});