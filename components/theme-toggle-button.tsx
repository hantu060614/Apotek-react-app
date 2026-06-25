import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/contexts/theme-context';

export function ThemeToggleButton() {
  const { colors, theme, toggleTheme } = useTheme();
  const iconName = theme === 'dark' ? 'white-balance-sunny' : 'moon-waning-crescent';

  return (
    <Pressable
      accessibilityLabel="Ganti tema"
      style={[styles.button, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
      onPress={toggleTheme}>
      <MaterialCommunityIcons color={colors.primary} name={iconName} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
});
