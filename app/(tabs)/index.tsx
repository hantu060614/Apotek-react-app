import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useObat, Obat } from '@/contexts/obat-context';
import { useAuth } from '@/contexts/auth-context';

type PaymentMethod = 'tunai' | 'qris' | 'dana' | 'gopay';

const PAYMENT_METHODS: { key: PaymentMethod; label: string; icon: string; color: string }[] = [
  { key: 'tunai', label: 'Tunai', icon: 'cash', color: '#16a34a' },
  { key: 'qris', label: 'QRIS', icon: 'qrcode-scan', color: '#7c3aed' },
  { key: 'dana', label: 'Dana', icon: 'wallet', color: '#2563eb' },
  { key: 'gopay', label: 'GoPay', icon: 'contactless-payment', color: '#00a74a' },
];

export default function CashierScreen() {
  const {
    dataObat,
    cart,
    cartTotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    processTransaction,
    saving,
    theme,
  } = useObat();
  const { user } = useAuth();

  const colors = theme.colors;
  const [bayarStr, setBayarStr] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
  const [showPayModal, setShowPayModal] = useState(false);

  const bayarNum = Number(bayarStr.replace(/[^0-9]/g, '')) || 0;
  const kembali = Math.max(0, bayarNum - cartTotal);
  const isNonCash = paymentMethod !== 'tunai';
  const canCheckout = cart.length > 0 && (isNonCash ? true : bayarNum >= cartTotal);

  const handleBayar = async () => {
    const bayarFinal = isNonCash ? cartTotal : bayarNum;
    const trx = await processTransaction(bayarFinal, paymentMethod, user);
    if (trx) {
      setBayarStr('');
      setShowPayModal(false);
      router.push(`/struk?id=${trx.id}`);
    }
  };

  const renderProduct = ({ item }: { item: Obat }) => (
    <Pressable
      style={[styles.productCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={() => addToCart(item)}
    >
      {item.gambar_url ? (
        <Image source={{ uri: item.gambar_url }} style={styles.productImage} />
      ) : (
        <View style={[styles.productImageEmpty, { backgroundColor: colors.surfaceAlt }]}>
          <MaterialCommunityIcons name="pill" size={28} color={colors.muted} />
        </View>
      )}
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
          {item.nama_obat}
        </Text>
        <Text style={[styles.productPrice, { color: colors.primary }]}>
          Rp {item.harga.toLocaleString('id-ID')}
        </Text>
        <Text
          style={[
            styles.productStock,
            { color: item.stok <= 5 ? colors.warning : colors.muted },
          ]}
        >
          Stok: {item.stok}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <MaterialCommunityIcons name="cash-register" size={22} color={colors.primary} />
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mesin Kasir</Text>
        <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.cartBadgeText}>{cart.length}</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* Left: Product Catalog */}
        <View style={styles.catalogSection}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>KATALOG OBAT</Text>
          <FlatList
            data={dataObat}
            keyExtractor={(item) => item.id}
            renderItem={renderProduct}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="package-variant" size={48} color={colors.muted} />
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  Belum ada data obat
                </Text>
              </View>
            }
          />
        </View>

        {/* Right: Cart Panel */}
        <View style={[styles.cartSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>KERANJANG</Text>

          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            style={styles.cartList}
            contentContainerStyle={{ paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={[styles.cartItem, { borderBottomColor: colors.border }]}>
                <View style={styles.cartItemInfo}>
                  <Text style={[styles.cartItemName, { color: colors.text }]} numberOfLines={1}>
                    {item.nama_obat}
                  </Text>
                  <Text style={[styles.cartItemPrice, { color: colors.muted }]}>
                    Rp {(item.harga * item.qty).toLocaleString('id-ID')}
                  </Text>
                </View>
                <View style={styles.qtyControls}>
                  <Pressable
                    onPress={() => updateCartQty(item.id, item.qty - 1)}
                    style={[styles.qtyBtn, { backgroundColor: colors.surfaceAlt }]}
                  >
                    <MaterialCommunityIcons name="minus" size={14} color={colors.text} />
                  </Pressable>
                  <Text style={[styles.qtyText, { color: colors.text }]}>{item.qty}</Text>
                  <Pressable
                    onPress={() => updateCartQty(item.id, item.qty + 1)}
                    style={[styles.qtyBtn, { backgroundColor: colors.surfaceAlt }]}
                  >
                    <MaterialCommunityIcons name="plus" size={14} color={colors.text} />
                  </Pressable>
                  <Pressable onPress={() => removeFromCart(item.id)} style={styles.removeBtn}>
                    <MaterialCommunityIcons name="close" size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyCart}>
                <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
                  Pilih obat untuk ditambahkan ke keranjang
                </Text>
              </View>
            }
          />

          {/* Summary & Checkout */}
          <View style={[styles.cartSummary, { borderTopColor: colors.border }]}>
            <View style={styles.totalRow}>
              <Text style={{ color: colors.muted, fontSize: 13 }}>Total</Text>
              <Text style={[styles.totalValue, { color: colors.text }]}>
                Rp {cartTotal.toLocaleString('id-ID')}
              </Text>
            </View>

            <Pressable
              disabled={cart.length === 0 || saving}
              style={[
                styles.checkoutBtn,
                { backgroundColor: colors.primary },
                (cart.length === 0 || saving) && { opacity: 0.4 },
              ]}
              onPress={() => setShowPayModal(true)}
            >
              {saving ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.checkoutBtnText}>BAYAR</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      {/* Payment Modal */}
      <Modal
        visible={showPayModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPayModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalBox, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Pilih Metode Bayar</Text>
              <TouchableOpacity onPress={() => setShowPayModal(false)}>
                <MaterialCommunityIcons name="close" size={22} color={colors.muted} />
              </TouchableOpacity>
            </View>

            {/* Total */}
            <View style={[styles.totalBox, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={{ color: colors.muted, fontSize: 13 }}>Total Belanja</Text>
              <Text style={[styles.totalBig, { color: colors.text }]}>
                Rp {cartTotal.toLocaleString('id-ID')}
              </Text>
            </View>

            {/* Payment Method Selector */}
            <Text style={[styles.methodLabel, { color: colors.muted }]}>Metode Pembayaran</Text>
            <View style={styles.methodGrid}>
              {PAYMENT_METHODS.map((m) => (
                <Pressable
                  key={m.key}
                  onPress={() => {
                    setPaymentMethod(m.key);
                    setBayarStr('');
                  }}
                  style={[
                    styles.methodCard,
                    { borderColor: paymentMethod === m.key ? m.color : colors.border,
                      backgroundColor: paymentMethod === m.key ? m.color + '18' : colors.surfaceAlt },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={m.icon as any}
                    size={24}
                    color={paymentMethod === m.key ? m.color : colors.muted}
                  />
                  <Text
                    style={{
                      color: paymentMethod === m.key ? m.color : colors.muted,
                      fontSize: 12,
                      fontWeight: '700',
                      marginTop: 4,
                    }}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Cash input only if tunai */}
            {paymentMethod === 'tunai' && (
              <>
                <Text style={[styles.methodLabel, { color: colors.muted }]}>Uang Tunai (Rp)</Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text },
                  ]}
                  keyboardType="numeric"
                  placeholder="Masukkan jumlah uang..."
                  placeholderTextColor={colors.muted}
                  value={bayarStr}
                  onChangeText={(v) => setBayarStr(v.replace(/[^0-9]/g, ''))}
                />
                <View style={styles.kembaliRow}>
                  <Text style={{ color: colors.muted, fontSize: 13 }}>Kembalian</Text>
                  <Text
                    style={{
                      fontWeight: 'bold',
                      fontSize: 16,
                      color: bayarNum >= cartTotal ? colors.success : colors.danger,
                    }}
                  >
                    Rp {kembali.toLocaleString('id-ID')}
                  </Text>
                </View>
              </>
            )}

            {/* Non-cash info */}
            {paymentMethod !== 'tunai' && (
              <View style={[styles.nonCashInfo, { backgroundColor: colors.surfaceAlt }]}>
                <MaterialCommunityIcons name="check-circle" size={20} color={colors.success} />
                <Text style={{ color: colors.text, marginLeft: 8, fontSize: 13 }}>
                  Pembayaran via {PAYMENT_METHODS.find((m) => m.key === paymentMethod)?.label} sudah dianggap lunas.
                </Text>
              </View>
            )}

            <Pressable
              disabled={saving || !canCheckout}
              style={[
                styles.bayarBtn,
                {
                  backgroundColor: PAYMENT_METHODS.find((m) => m.key === paymentMethod)?.color ?? colors.primary,
                },
                (!canCheckout || saving) && { opacity: 0.4 },
              ]}
              onPress={handleBayar}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.bayarBtnText}>
                  KONFIRMASI BAYAR
                </Text>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  cartBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  body: {
    flex: 1,
    flexDirection: 'column',
    padding: 12,
    gap: 12,
  },
  catalogSection: {
    flex: 1.4,
  },
  cartSection: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  grid: {
    gap: 10,
    paddingBottom: 10,
  },
  row: {
    gap: 10,
  },
  productCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 80,
    resizeMode: 'cover',
  },
  productImageEmpty: {
    width: '100%',
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    padding: 8,
  },
  productName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 3,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 1,
  },
  productStock: {
    fontSize: 10,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 13,
  },
  cartList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  cartItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  cartItemPrice: {
    fontSize: 11,
    marginTop: 2,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  qtyBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 13,
    fontWeight: 'bold',
    minWidth: 16,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 3,
    marginLeft: 2,
  },
  emptyCart: {
    padding: 20,
    alignItems: 'center',
  },
  cartSummary: {
    padding: 12,
    borderTopWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkoutBtn: {
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalBox: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  totalBig: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 4,
  },
  methodLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  methodGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  methodCard: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  kembaliRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  nonCashInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  bayarBtn: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  bayarBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
});
