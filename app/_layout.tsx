import { Stack } from 'expo-router';
import { LogBox } from 'react-native';

import { AuthProvider } from '@/contexts/auth-context';
import { ObatProvider } from '@/contexts/obat-context';
import { ThemeProvider } from '@/contexts/theme-context';

LogBox.ignoreLogs([
  'Could not reach Cloud Firestore backend',
  '@firebase/firestore',
]);

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ObatProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </ObatProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
