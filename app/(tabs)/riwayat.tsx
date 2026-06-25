import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useObat, Transaksi } from '@/contexts/obat-context';

export default function RiwayatScreen() {
  const { dataTransaksi, deleteSemuaTransaksi, deleteTransaksi, refreshData, refreshing, theme } = useObat();
  const colors = theme.colors;

  const renderItem = ({ item }: { item: Transaksi }) => {
    const tanggal = new Date(item.waktu).toLocaleDateString('id-ID');
    const jam = new Date(item.waktu).toLocaleTimeString('id-ID');

    return (
      <View>
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push(`/struk?id=${item.id}`)}
        >
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MaterialCommunityIcons name="receipt" size={20} color={colors.primary} />
              <Text style={[styles.trxId, { color: colors.text }]}>
                #{item.id.substring(0, 8).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.time, { color: colors.muted }]}>
              {tanggal} {jam}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.cardBody}>
            <View>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                {item.items.length} item barang dibeli
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
                Kasir: {item.kasirNama ?? '-'}
              </Text>
            </View>
            <Text style={[styles.total, { color: colors.text }]}>
              Rp {item.total_harga.toLocaleString('id-ID')}
            </Text>
          </View>

          <View style={[styles.cardFooter, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: 'bold' }}>
              Lihat & Cetak Struk
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
          </View>
        </Pressable>

        <Pressable
          onPress={() => deleteTransaksi(item.id)}
          style={[styles.deleteBtn, { backgroundColor: colors.dangerSoft }]}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.danger} />
          <Text style={{ color: colors.danger, fontWeight: '800' }}>Hapus</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={dataTransaksi}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.primary} onRefresh={refreshData} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>Riwayat Transaksi</Text>
                <Text style={[styles.subtitle, { color: colors.muted }]}>Daftar penjualan harian kasir</Text>
              </View>
              <Pressable
                onPress={deleteSemuaTransaksi}
                style={[styles.clearBtn, { backgroundColor: colors.dangerSoft }]}
              >
                <Text style={{ color: colors.danger, fontWeight: '900' }}>Hapus Semua</Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="receipt-outline" size={64} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>Belum ada transaksi</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: 12,
    padding: 18,
    paddingBottom: 34,
  },
  header: {
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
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
  card: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  trxId: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  time: {
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(150,150,150,0.2)',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  total: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  deleteBtn: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 10,
  },
});
