import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Href, Redirect, Tabs } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { ThemeToggleButton } from '@/components/theme-toggle-button';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';

export default function KasirLayout() {
  const { logout, role, user } = useAuth();
  const { colors } = useTheme();

  if (!user) {
    return <Redirect href={'/login' as Href} />;
  }

  if (role !== 'kasir') {
    return <Redirect href={'/(admin)' as Href} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitle: () => (
          <View>
            <Text style={{ color: colors.text, fontWeight: '900' }}>{user?.namaLengkap ?? 'Kasir'}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Dashboard Kasir</Text>
          </View>
        ),
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 10 }}>
            <ThemeToggleButton />
            <Pressable
              onPress={() =>
                Alert.alert('Logout', 'Keluar dari aplikasi?', [
                  { text: 'Batal', style: 'cancel' },
                  { text: 'Logout', style: 'destructive', onPress: logout },
                ])
              }
            >
              <MaterialCommunityIcons color={colors.danger} name="logout-variant" size={24} />
            </Pressable>
          </View>
        ),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 4,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 70,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '800',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Kasir',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons color={color} name="cash-register" size={26} />
          ),
        }}
      />
    </Tabs>
  );
}
