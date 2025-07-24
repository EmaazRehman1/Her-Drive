import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  Pressable
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Link, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Mail, Lock, ArrowRight, ChevronLeft } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [showPasswordScreen, setShowPasswordScreen] = useState(false);
  const router = useRouter();

  const handleEmailSubmit = async () => {
    setIsLoading(true);
    setError('');
    if (!email) {
      setError('Please enter your email');
      setIsLoading(false);
      return;
    }
    try {
      const response = await fetch('https://herdrive.vercel.app/api/otp/sendOTP', {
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

      setShowOtpScreen(true);

    } catch (err: any) {
      console.error('Error sending OTP:', err);
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('https://herdrive.vercel.app/api/otp/validateOTP', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp: Number(otp) }),
      });

      const data = await response.json();
      await SecureStore.setItemAsync("otpToken",data.accessToken)
      console.log('OTP Verification Response:', data);

      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'OTP verification failed');
      }

      setShowOtpScreen(false);
      setShowPasswordScreen(true);

    } catch (err: any) {
      setError(err.Message || 'OTP verification failed');
      console.error('Error verifying OTP:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!password) {
      setError('Please enter your password');
      return;
    }
    setError('');
    try {
      setIsLoading(true);
      const otpToken = await SecureStore.getItemAsync("otpToken")
      const response = await fetch('https://herdrive.vercel.app/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "token":`Bearer ${otpToken}`

        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      console.log('Login Response:', data);
      if (!response.ok || !data.Status) {
        throw new Error(data.Message || 'Login failed');
      }
      await SecureStore.setItemAsync('token', data.accessToken);
      await SecureStore.setItemAsync('user', JSON.stringify(data.data));
      console.log('user',await SecureStore.getItemAsync('user'))
    console.log('token',await SecureStore.getItemAsync('token'))
      if(data.data.role === 'admin') {
        router.push('/(admin)');
      } else if(data.data.role === 'driver') {
        router.push('/(driver)');
      } else {
        router.push('/(passenger)');
      }
    } catch (err:any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const goBackToEmail = () => {
    setShowOtpScreen(false);
    setShowPasswordScreen(false);
    setError('');
  };

  const goBackToOtp = () => {
    setShowPasswordScreen(false);
    setShowOtpScreen(true);
    setError('');
  };

 useEffect(() => {
  const checkUserAndRedirect = async () => {
    try {
      const userData = await SecureStore.getItemAsync("user");
      if (userData) {
        const user:any = JSON.parse(userData);
        if (user?.role) {
          router.push(`/(${user.role})`);
        }
      }
    } catch (error) {
      console.error("Error retrieving user data:", error);
    }
  };

  checkUserAndRedirect();
}, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Image
              source={ require("@/assets/images/icon.png") } 
              style={styles.logo}
              contentFit="cover"
            />
            <Text style={styles.title}>HerDrive</Text>
            <Text style={styles.subtitle}>
              {showOtpScreen ? 'Enter the OTP sent to your email' : 
               showPasswordScreen ? 'Enter your password' : 
               'Welcome back! Sign in to continue'}
            </Text>
          </View>

          {!showOtpScreen && !showPasswordScreen ? (
            <View style={styles.form}>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              
              <View style={styles.inputContainer}>
                <Mail size={20} color="#757575" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                placeholderTextColor="#212121" 

                />
              </View>

              <TouchableOpacity 
                style={styles.button} 
                onPress={handleEmailSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Text style={styles.buttonText}>Sending OTP...</Text>
                ) : (
                  <Text style={styles.buttonText}>Continue</Text>
                )}
                <ArrowRight size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          ) : showOtpScreen ? (
            <View style={styles.form}>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, {textAlign: 'center', letterSpacing: 8}]}
                  placeholder="Enter OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={4}
                placeholderTextColor="#212121" 

                />
              </View>

              <View style={styles.rowButtons}>
                <TouchableOpacity 
                  style={[styles.button, styles.backButton]} 
                  onPress={goBackToEmail}
                >
                  <ChevronLeft size={20} color="#757575" />
                  <Text style={[styles.buttonText, {color: '#757575'}]}>Back</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.button, {flex: 1}]} 
                  onPress={handleOtpVerify}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Text style={styles.buttonText}>Verifying...</Text>
                  ) : (
                    <Text style={styles.buttonText}>Verify OTP</Text>
                  )}
                  <ArrowRight size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.form}>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              
              <View style={styles.inputContainer}>
                <Lock size={20} color="#757575" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                placeholderTextColor="#212121" 

                />
              </View>

              <TouchableOpacity 
                style={styles.forgotPassword} 
                onPress={() => router.push('/(auth)/forgot-password')}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <View style={styles.rowButtons}>
                <TouchableOpacity 
                  style={[styles.button, styles.backButton]} 
                  onPress={goBackToOtp}
                >
                  <ChevronLeft size={20} color="#757575" />
                  <Text style={[styles.buttonText, {color: '#757575'}]}>Back</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.button, {flex: 1}]} 
                  onPress={handleLogin}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Text style={styles.buttonText}>Signing In...</Text>
                  ) : (
                    <Text style={styles.buttonText}>Sign In</Text>
                  )}
                  <ArrowRight size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {!showOtpScreen && !showPasswordScreen && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <Link href="/(auth)/otp" asChild>
                <TouchableOpacity>
                  <Text style={styles.footerLink}>Sign Up</Text>
                </TouchableOpacity>
              </Link>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fa1291',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
  },
  form: {
    marginBottom: 24,
  },
  error: {
    color: '#FF3B30',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: '#F8F8F8',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#212121',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#fa1291',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#757575',
    marginRight: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  rowButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: '#757575',
    fontSize: 14,
  },
  footerLink: {
    color: '#fa1291',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
});