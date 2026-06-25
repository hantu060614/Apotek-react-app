import { ActivityIndicator, View } from 'react-native';
import { Href, Redirect } from 'expo-router';

import { useAuth } from '@/contexts/auth-context';

export default function Index() {
  const { isLoading, role, user } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href={'/login' as Href} />;
  }

  return <Redirect href={(role === 'admin' ? '/(admin)' : '/(kasir)') as Href} />;
}
