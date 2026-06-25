import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Href, Redirect, Tabs } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { ThemeToggleButton } from '@/components/theme-toggle-button';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';

export default function AdminLayout() {
  const { logout, role, user } = useAuth();
  const { colors } = useTheme();

  if (!user) {
    return <Redirect href={'/login' as Href} />;
  }

  if (role !== 'admin') {
    return <Redirect href={'/(kasir)' as Href} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitle: () => (
          <View>
            <Text style={{ color: colors.text, fontWeight: '900' }}>{user?.namaLengkap ?? 'Admin'}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Dashboard Admin</Text>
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
        tabBarButton: HapticTab,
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
          title: 'Stok',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="package-variant-closed" size={24} />,
        }}
      />
      <Tabs.Screen
        name="kasir"
        options={{
          title: 'Kasir',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="cash-register" size={24} />,
        }}
      />
      <Tabs.Screen
        name="transaksi"
        options={{
          title: 'Transaksi',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="receipt" size={24} />,
        }}
      />
      <Tabs.Screen
        name="laporan"
        options={{
          title: 'Laporan',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="chart-bar" size={24} />,
        }}
      />
    </Tabs>
  );
}
