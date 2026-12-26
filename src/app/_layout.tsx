import React from 'react';
import { StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';

export default function RootLayout() {
  const { colors, isDark } = useTheme();

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.bg }]}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
            animation: 'fade_from_bottom',
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="camera/[poseId]"
            options={{
              animation: 'slide_from_bottom',
              gestureEnabled: false,
              contentStyle: { backgroundColor: '#000000' },
            }}
          />
          <Stack.Screen
            name="preview"
            options={{
              animation: 'fade',
              presentation: 'fullScreenModal',
            }}
          />
          <Stack.Screen
            name="offline"
            options={{
              animation: 'slide_from_bottom',
              presentation: 'modal',
            }}
          />
          <Stack.Screen
            name="photobooth/index"
            options={{
              animation: 'slide_from_bottom',
              gestureEnabled: false,
              contentStyle: { backgroundColor: '#000000' },
            }}
          />
          <Stack.Screen
            name="photobooth/editor"
            options={{
              animation: 'fade',
            }}
          />
          <Stack.Screen
            name="onboarding"
            options={{
              animation: 'fade',
              presentation: 'fullScreenModal',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="menu"
            options={{
              animation: 'slide_from_bottom',
              presentation: 'modal',
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
