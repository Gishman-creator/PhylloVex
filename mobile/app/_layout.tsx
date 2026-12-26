import '@/global.css';

import { COLORS, NAV_THEME } from '@/lib/theme';
import { Commissioner_400Regular } from '@expo-google-fonts/commissioner/400Regular';
import { Commissioner_600SemiBold } from '@expo-google-fonts/commissioner/600SemiBold';
import { Commissioner_800ExtraBold } from '@expo-google-fonts/commissioner/800ExtraBold';
import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, problem] = useFonts({ Commissioner_400Regular, Commissioner_600SemiBold, Commissioner_800ExtraBold });
  useEffect(() => { if (ready || problem) void SplashScreen.hideAsync(); }, [ready, problem]);
  if (!ready && !problem && Platform.OS !== 'web') return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider value={NAV_THEME}>
        <StatusBar style="light" />
        {/* On a computer the app stays phone-sized, in the middle. */}
        <View className="bg-sage flex-1 items-center"><View className="w-full max-w-[480px] flex-1 overflow-hidden">
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
            <Stack.Screen name="check" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
          </Stack>
        </View></View>
        <PortalHost />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
