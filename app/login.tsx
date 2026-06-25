import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Href, Redirect, router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';

export default function LoginScreen() {
  const { login, role, isLoading, user } = useAuth();
  const { colors } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user) {
    return <Redirect href={(role === 'admin' ? '/(admin)' : '/(kasir)') as Href} />;
  }

  const handleLogin = async () => {
    setSaving(true);
    setError('');
    const result = await login(username, password);
    setSaving(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    router.replace((result.role === 'admin' ? '/(admin)' : '/(kasir)') as Href);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View style={styles.wrap}>
          <View style={[styles.brand, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MaterialCommunityIcons name="hospital-box" size={34} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>Stok Obat</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Login admin atau kasir untuk masuk ke sistem
            </Text>
          </View>

          <View style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.text }]}>Username</Text>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="admin / kasir"
              placeholderTextColor={colors.muted}
              style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surfaceAlt }]}
              value={username}
              onChangeText={setUsername}
            />

            <Text style={[styles.label, { color: colors.text }]}>Password</Text>
            <View style={[styles.passwordWrap, { borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}>
              <TextInput
                placeholder="123"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showPassword}
                style={[styles.passwordInput, { color: colors.text }]}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword((current) => !current)}>
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.muted}
                />
              </Pressable>
            </View>

            {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

            <Pressable
              disabled={saving}
              style={[styles.button, { backgroundColor: colors.primary }, saving && { opacity: 0.6 }]}
              onPress={handleLogin}
            >
              {saving ? <ActivityIndicator color={colors.primaryText} /> : <Text style={[styles.buttonText, { color: colors.primaryText }]}>Masuk</Text>}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1 },
  wrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  brand: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    padding: 20,
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  form: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 12,
  },
  passwordWrap: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 12,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
  },
  error: {
    fontSize: 13,
    fontWeight: '700',
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    minHeight: 50,
    justifyContent: 'center',
    marginTop: 6,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '900',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
