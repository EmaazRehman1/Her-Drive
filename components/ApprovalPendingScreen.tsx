import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { CheckCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
const THEME_COLOR = '#fa1291';
const THEME_COLOR_LIGHT = '#ff66c4';

const ApprovalPendingScreen = () => {
  const navigation = useNavigation();
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
    router.replace('/(auth)/login'); // Use router.replace for Expo Router
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <CheckCircle size={80} color={THEME_COLOR} style={styles.icon} />
        <Text style={styles.title}>Account Created!</Text>
        <Text style={styles.subtitle}>Please wait for admin approval</Text>
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>Redirecting to login in 5 seconds...</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  icon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: THEME_COLOR,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#555',
    textAlign: 'center',
    marginBottom: 24,
  },
  timerContainer: {
    marginTop: 32,
    padding: 16,
    backgroundColor: THEME_COLOR_LIGHT + '20', // 20% opacity
    borderRadius: 8,
  },
  timerText: {
    fontSize: 14,
    color: 'black',
  },
});

export default ApprovalPendingScreen;