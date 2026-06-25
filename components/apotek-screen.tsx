import { PropsWithChildren } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useObat } from '@/contexts/obat-context';

type ApotekScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  refreshable?: boolean;
}>;

export function ApotekScreen({ children, refreshable, subtitle, title }: ApotekScreenProps) {
  const { refreshData, refreshing, theme } = useObat();
  const colors = theme.colors;

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { backgroundColor: colors.background }]}
      refreshControl={
        refreshable ? (
          <RefreshControl refreshing={refreshing} tintColor={colors.primary} onRefresh={refreshData} />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
      </View>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 34,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
});
