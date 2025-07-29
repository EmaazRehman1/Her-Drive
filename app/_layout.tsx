import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '@/hooks/useAuth';
import ChatbotModal from '@/components/ChatBotModal';
// import "../global.css"

export default function RootLayout() {
  useFrameworkReady();

  return (
    <>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <ChatbotModal />
        <StatusBar style="auto" />
      </AuthProvider>
    </>
  );
}
