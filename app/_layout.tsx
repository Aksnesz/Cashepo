import { useColorScheme } from '@/hooks/use-color-scheme';
import { Lato_700Bold, useFonts as useLato } from '@expo-google-fonts/lato';
import { OpenSans_400Regular, OpenSans_600SemiBold, useFonts as useOpenSans } from '@expo-google-fonts/open-sans';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import 'react-native-reanimated';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [latoLoaded] = useLato({ Lato_700Bold });
  const [openSansLoaded] = useOpenSans({ OpenSans_400Regular, OpenSans_600SemiBold });

  if (!latoLoaded || !openSansLoaded) {
    // Simple loading fallback while fonts load
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading fonts…</Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'light' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="dashboard" options={{ headerShown: false }} />
        <Stack.Screen name="dashboardadmin" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
