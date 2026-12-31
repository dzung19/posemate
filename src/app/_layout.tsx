import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { DARK_COLORS, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorContainer}>
      <View style={styles.errorCard}>
        <View style={styles.errorIconWrap}>
          <Feather name="alert-triangle" size={26} color={DARK_COLORS.amber} />
        </View>
        <Text style={styles.errorTitle}>Đã xảy ra sự cố / Something went wrong</Text>
        <Text style={styles.errorMessage} numberOfLines={4}>
          {error.message || 'Unexpected error'}
        </Text>
        <Pressable onPress={retry} style={styles.retryBtn}>
          <Feather name="refresh-cw" size={15} color={DARK_COLORS.accentText} />
          <Text style={styles.retryText}>Thử lại / Try Again</Text>
        </Pressable>
      </View>
    </View>
  );
}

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
  errorContainer: {
    flex: 1,
    backgroundColor: DARK_COLORS.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: DARK_COLORS.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: DARK_COLORS.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 12,
  },
  errorIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: DARK_COLORS.amberBg,
    borderWidth: 1,
    borderColor: DARK_COLORS.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorTitle: {
    color: DARK_COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  errorMessage: {
    color: DARK_COLORS.textSecondary,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: DARK_COLORS.accent,
  },
  retryText: {
    color: DARK_COLORS.accentText,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
