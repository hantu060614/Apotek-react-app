import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { ApotekScreen } from '@/components/apotek-screen';
import { Obat, useObat } from '@/contexts/obat-context';

export default function StockScreen() {
  const { dataObat, deleteObat, errorMessage, loading, refreshData, stats, theme } = useObat();
  const colors = theme.colors;

  return (
    <ApotekScreen
      refreshable
      title="Stok Obat"
      subtitle={`${stats.totalJenis} jenis obat • ${stats.totalStok} total stok`}>
      <View style={styles.toolbar}>
        <Pressable
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/(admin)/add' as Href)}>
          <MaterialCommunityIcons color={colors.primaryText} name="plus" size={20} />
          <Text style={[styles.addText, { color: colors.primaryText }]}>Tambah</Text>
        </Pressable>
        <Pressable
          style={[styles.refreshButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={refreshData}>
          <MaterialCommunityIcons color={colors.primary} name="reload" size={21} />
        </Pressable>
      </View>

      {errorMessage ? (
        <View style={[styles.notice, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
          <Text style={[styles.noticeText, { color: colors.text }]}>{errorMessage}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={[styles.loadingBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.muted }]}>Memuat stok...</Text>
        </View>
      ) : null}

      {!loading && dataObat.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <MaterialCommunityIcons color={colors.muted} name="clipboard-text-outline" size={42} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Belum ada obat</Text>
          <Text style={[styles.emptyText, { color: colors.muted }]}>Tambah data obat agar muncul di daftar stok.</Text>
        </View>
      ) : (
        dataObat.map((item) => <ObatCard key={item.id} item={item} onDelete={() => deleteObat(item.id)} />)
      )}
    </ApotekScreen>
  );
}

function ObatCard({ item, onDelete }: { item: Obat; onDelete: () => void }) {
  const { setFormFromObat, theme } = useObat();
  const colors = theme.colors;
  const stockColor = item.stok <= 5 ? colors.warning : colors.success;

  function editItem() {
    setFormFromObat(item);
    router.push(`/(admin)/add?id=${item.id}` as Href);
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Image source={{ uri: item.gambar_url }} style={[styles.image, { backgroundColor: colors.surfaceAlt }]} />
      <View style={styles.content}>
        <View style={styles.cardHeader}>
          <View style={styles.nameBlock}>
            <Text style={[styles.kode, { color: colors.primary }]}>{item.kode_obat}</Text>
            <Text style={[styles.nama, { color: colors.text }]}>{item.nama_obat}</Text>
            <Text style={[styles.meta, { color: colors.muted }]}>{item.jenis_obat}</Text>
          </View>
          <View style={[styles.stockBadge, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.stockText, { color: stockColor }]}>{item.stok}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.price, { color: colors.text }]}>Rp {item.harga.toLocaleString('id-ID')}</Text>
          <Text style={[styles.valueText, { color: colors.muted }]}>
            Nilai Rp {(item.harga * item.stok).toLocaleString('id-ID')}
          </Text>
        </View>

        {item.keterangan ? <Text style={[styles.note, { color: colors.muted }]}>{item.keterangan}</Text> : null}

        <View style={styles.actionRow}>
          <Pressable style={[styles.editButton, { backgroundColor: colors.primarySoft }]} onPress={editItem}>
            <MaterialCommunityIcons color={colors.primary} name="pencil-outline" size={18} />
            <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
          </Pressable>
          <Pressable style={[styles.deleteButton, { backgroundColor: colors.dangerSoft }]} onPress={onDelete}>
            <MaterialCommunityIcons color={colors.danger} name="trash-can-outline" size={18} />
            <Text style={[styles.deleteText, { color: colors.danger }]}>Hapus</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  addButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
  },
  addText: {
    fontWeight: '900',
  },
  refreshButton: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    width: 50,
  },
  notice: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 12,
  },
  noticeText: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  loadingBox: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
    padding: 14,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    padding: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 8,
  },
  emptyText: {
    lineHeight: 19,
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    padding: 10,
  },
  image: {
    borderRadius: 8,
    height: 118,
    width: 92,
  },
  content: {
    flex: 1,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nameBlock: {
    flex: 1,
    paddingRight: 8,
  },
  kode: {
    fontSize: 12,
    fontWeight: '900',
  },
  nama: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
  stockBadge: {
    alignItems: 'center',
    borderRadius: 8,
    minWidth: 40,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  stockText: {
    fontSize: 15,
    fontWeight: '900',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 9,
  },
  price: {
    fontSize: 13,
    fontWeight: '900',
  },
  valueText: {
    fontSize: 12,
    fontWeight: '700',
  },
  note: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 7,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  editButton: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  editText: {
    fontWeight: '900',
  },
  deleteButton: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteText: {
    fontWeight: '900',
  },
});
