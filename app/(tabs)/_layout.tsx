import { Href, Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';

export default function TabLayout() {
  const { role, user } = useAuth();

  if (!user) {
    return <Redirect href={'/login' as Href} />;
  }

  if (role === 'admin') {
    return <Redirect href={'/(admin)' as Href} />;
  }

  return <Redirect href={'/(kasir)' as Href} />;
}
