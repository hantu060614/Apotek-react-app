import * as ImagePicker from 'expo-image-picker';
import { Href, router } from 'expo-router';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';

import { AppTheme } from '@/constants/apotek-theme';
import { db } from '@/config/firebase';
import { UserSession } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';

export type Obat = {
  id: string;
  kode_obat: string;
  nama_obat: string;
  jenis_obat: string;
  stok: number;
  harga: number;
  keterangan: string;
  gambar_url: string;
};

export type ObatForm = {
  kode_obat: string;
  nama_obat: string;
  jenis_obat: string;
  stok: string;
  harga: string;
  keterangan: string;
  gambar_url: string;
};

export type CartItem = Obat & {
  qty: number;
};

export type Transaksi = {
  id: string;
  waktu: string;
  items: CartItem[];
  total_harga: number;
  bayar: number;
  kembali: number;
  metode_bayar: string;
  kasirId?: string;
  kasirNama?: string;
};

type ObatContextValue = {
  dataObat: Obat[];
  dataTransaksi: Transaksi[];
  errorMessage: string;
  form: ObatForm;
  cart: CartItem[];
  cartTotal: number;
  isDarkMode: boolean;
  loading: boolean;
  refreshing: boolean;
  saving: boolean;
  stats: {
    totalJenis: number;
    totalStok: number;
    nilaiStok: number;
    stokMenipis: number;
  };
  theme: AppTheme;
  editId: string | null;
  deleteObat: (id: string) => void;
  deleteTransaksi: (id: string) => void;
  deleteSemuaTransaksi: () => void;
  getObatById: (id?: string | string[]) => Obat | undefined;
  pilihGambar: () => Promise<void>;
  refreshData: () => Promise<void>;
  resetForm: () => void;
  setFormFromObat: (obat: Obat) => void;
  simpanObat: () => Promise<boolean>;
  toggleTheme: () => Promise<void>;
  updateForm: (field: keyof ObatForm, value: string) => void;
  
  // Cart & POS
  addToCart: (obat: Obat) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  processTransaction: (bayar: number, metodeBayar?: string, kasir?: UserSession | null) => Promise<Transaksi | null>;
  loadTransaksi: () => Promise<void>;
};

const emptyForm: ObatForm = {
  kode_obat: '',
  nama_obat: '',
  jenis_obat: '',
  stok: '',
  harga: '',
  keterangan: '',
  gambar_url: '',
};

const ObatContext = createContext<ObatContextValue | null>(null);

function withTimeout<T>(promise: Promise<T>, message: string, ms = 20000) {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

function normalizeError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';

  if (message.toLowerCase().includes('timeout')) {
    return 'Koneksi ke Firebase terlalu lama. Cek internet HP, rules Firebase, lalu coba lagi.';
  }

  if (code === 'permission-denied' || message.includes('permission-denied')) {
    return 'Akses Firestore ditolak. Cek rules Firestore.';
  }

  if (code === 'invalid-argument' || message.includes('invalid-argument')) {
    return 'Data atau path Firebase tidak valid. Cek field wajib, tipe data, dan ID dokumen.';
  }

  if (code === 'not-found' || message.includes('not-found')) {
    return 'Data Firebase tidak ditemukan.';
  }

  if (message.includes('unavailable') || message.includes('network')) {
    return 'Firebase belum bisa dihubungi. Pastikan HP punya internet yang stabil.';
  }

  return `Terjadi masalah saat menghubungi Firebase.${code ? ` Kode: ${code}.` : ''}`;
}

function parseString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function parseNumber(value: unknown) {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function parseDateValue(value: unknown) {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }

  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return value;
  }

  return '';
}

function compareIsoDesc(a: string, b: string) {
  return (Date.parse(b) || 0) - (Date.parse(a) || 0);
}

function isValidDocumentId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && !id.includes('/');
}

function mapObat(document: { id: string; data: () => Record<string, unknown> }): Obat {
  const item = document.data();

  return {
    id: document.id,
    kode_obat: parseString(item.kode_obat),
    nama_obat: parseString(item.nama_obat),
    jenis_obat: parseString(item.jenis_obat),
    stok: parseNumber(item.stok),
    harga: parseNumber(item.harga),
    keterangan: parseString(item.keterangan),
    gambar_url: parseString(item.gambar_url),
  };
}

function mapCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      id: parseString(item.id),
      kode_obat: parseString(item.kode_obat),
      nama_obat: parseString(item.nama_obat),
      jenis_obat: parseString(item.jenis_obat),
      stok: parseNumber(item.stok),
      harga: parseNumber(item.harga),
      keterangan: parseString(item.keterangan),
      gambar_url: parseString(item.gambar_url),
      qty: parseNumber(item.qty),
    }))
    .filter((item) => item.id && item.nama_obat && item.qty > 0);
}

function mapTransaksi(document: { id: string; data: () => Record<string, unknown> }): Transaksi {
  const item = document.data();

  return {
    id: document.id,
    waktu: parseDateValue(item.waktu),
    items: mapCartItems(item.items),
    total_harga: parseNumber(item.total_harga),
    bayar: parseNumber(item.bayar),
    kembali: parseNumber(item.kembali),
    metode_bayar: parseString(item.metode_bayar) || 'tunai',
    kasirId: parseString(item.kasirId) || undefined,
    kasirNama: parseString(item.kasirNama) || undefined,
  };
}

export function ObatProvider({ children }: PropsWithChildren) {
  const { appTheme, theme: themeName, toggleTheme } = useTheme();
  const [dataObat, setDataObat] = useState<Obat[]>([]);
  const [dataTransaksi, setDataTransaksi] = useState<Transaksi[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [form, setForm] = useState<ObatForm>(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // POS Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  const theme = appTheme;

  const stats = useMemo(
    () => ({
      totalJenis: dataObat.length,
      totalStok: dataObat.reduce((total, item) => total + item.stok, 0),
      nilaiStok: dataObat.reduce((total, item) => total + item.stok * item.harga, 0),
      stokMenipis: dataObat.filter((item) => item.stok <= 5).length,
    }),
    [dataObat]
  );
  
  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.harga * item.qty), 0);
  }, [cart]);

  const loadData = useCallback(async () => {
    const snapshot = await withTimeout(
      getDocs(collection(db, 'tbobat')),
      'timeout mengambil data obat dari Firebase',
      15000
    );

    const obat = snapshot.docs
      .map((document) => ({
        createdAt: parseDateValue(document.data().created_at),
        data: mapObat(document),
      }))
      .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt))
      .map((item) => item.data);

    setDataObat(obat);
    setErrorMessage('');
  }, []);

  const loadTransaksi = useCallback(async () => {
    try {
      const snapshot = await withTimeout(
        getDocs(collection(db, 'tbtransaksi')),
        'timeout mengambil data transaksi dari Firebase',
        15000
      );

      const trans = snapshot.docs.map(mapTransaksi).sort((a, b) => compareIsoDesc(a.waktu, b.waktu));

      setDataTransaksi(trans);
    } catch (error) {
      console.log('Gagal load transaksi:', error);
      setErrorMessage(normalizeError(error));
    }
  }, []);

  const getDataObat = useCallback(async () => {
    try {
      setLoading(true);
      await loadData();
      await loadTransaksi();
    } catch (error) {
      console.log('Gagal mengambil data obat:', error);
      setErrorMessage(normalizeError(error));
    } finally {
      setLoading(false);
    }
  }, [loadData, loadTransaksi]);

  useEffect(() => {
    getDataObat();
  }, [getDataObat]);

  const updateForm = useCallback((field: keyof ObatForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  }, []);

  const resetForm = useCallback(() => {
    setForm(emptyForm);
    setEditId(null);
  }, []);

  const getObatById = useCallback((id?: string | string[]) => {
    const selectedId = Array.isArray(id) ? id[0] : id;
    return dataObat.find((item) => item.id === selectedId);
  }, [dataObat]);

  const setFormFromObat = useCallback((obat: Obat) => {
    setEditId(obat.id);
    setForm({
      kode_obat: obat.kode_obat,
      nama_obat: obat.nama_obat,
      jenis_obat: obat.jenis_obat,
      stok: String(obat.stok),
      harga: String(obat.harga),
      keterangan: obat.keterangan,
      gambar_url: obat.gambar_url,
    });
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadData();
      await loadTransaksi();
    } catch (error) {
      console.log('Gagal refresh data obat:', error);
      setErrorMessage(normalizeError(error));
    } finally {
      setRefreshing(false);
    }
  }, [loadData, loadTransaksi]);

  const pilihGambar = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Izin dibutuhkan', 'Berikan izin galeri untuk memilih gambar obat.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      updateForm('gambar_url', result.assets[0].uri);
    }
  }, [updateForm]);

  function validateForm() {
    if (
      !form.kode_obat.trim() ||
      !form.nama_obat.trim() ||
      !form.jenis_obat.trim() ||
      !form.stok.trim() ||
      !form.harga.trim() ||
      !form.gambar_url.trim()
    ) {
      Alert.alert('Data belum lengkap', 'Kode, nama, jenis, stok, harga, dan gambar wajib diisi.');
      return false;
    }

    const stokNumber = Number(form.stok);
    const hargaNumber = Number(form.harga);

    if (!Number.isFinite(stokNumber) || !Number.isFinite(hargaNumber)) {
      Alert.alert('Data tidak valid', 'Stok dan harga harus berupa angka.');
      return false;
    }

    if (stokNumber < 0 || hargaNumber <= 0) {
      Alert.alert('Data tidak valid', 'Stok tidak boleh minus dan harga harus lebih dari 0.');
      return false;
    }

    return true;
  }

  async function simpanObat() {
    if (!validateForm()) {
      return false;
    }

    try {
      setSaving(true);
      const payload = {
        kode_obat: form.kode_obat.trim(),
        nama_obat: form.nama_obat.trim(),
        jenis_obat: form.jenis_obat.trim(),
        stok: Number(form.stok),
        harga: Number(form.harga),
        keterangan: form.keterangan.trim(),
        gambar_url: form.gambar_url.trim(),
        updated_at: serverTimestamp(),
        ...(editId ? {} : { created_at: serverTimestamp() }),
      };

      if (editId) {
        if (!isValidDocumentId(editId)) {
          throw new Error('invalid-argument: ID dokumen obat tidak valid.');
        }

        await withTimeout(updateDoc(doc(db, 'tbobat', editId), payload), 'timeout update obat', 15000);
        Alert.alert('Berhasil', 'Data obat berhasil diperbarui.');
      } else {
        await withTimeout(addDoc(collection(db, 'tbobat'), payload), 'timeout simpan obat', 15000);
        Alert.alert('Berhasil', 'Data obat berhasil disimpan.');
      }

      resetForm();
      await refreshData();
      router.replace('/(admin)' as Href);
      return true;
    } catch (error) {
      console.log('Gagal menyimpan data obat:', error);
      Alert.alert('Gagal menyimpan', normalizeError(error));
      return false;
    } finally {
      setSaving(false);
    }
  }

  function deleteObat(id: string) {
    if (!isValidDocumentId(id)) {
      Alert.alert('Gagal menghapus', 'ID dokumen obat tidak valid.');
      return;
    }

    Alert.alert('Hapus data', 'Yakin ingin menghapus obat ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await withTimeout(deleteDoc(doc(db, 'tbobat', id)), 'timeout hapus obat', 15000);

            if (editId === id) {
              resetForm();
            }

            await refreshData();
          } catch (error) {
            console.log('Gagal menghapus data obat:', error);
            Alert.alert('Gagal menghapus', normalizeError(error));
          }
        },
      },
    ]);
  }

  // --- POS Cashier Functions ---

  const addToCart = useCallback((obat: Obat) => {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === obat.id);
      if (existing) {
        if (existing.qty >= obat.stok) {
          Alert.alert('Stok tidak cukup', `Stok ${obat.nama_obat} hanya tersisa ${obat.stok}.`);
          return currentCart;
        }
        return currentCart.map((item) =>
          item.id === obat.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      if (obat.stok <= 0) {
        Alert.alert('Stok Habis', `${obat.nama_obat} sedang kosong.`);
        return currentCart;
      }
      return [...currentCart, { ...obat, qty: 1 }];
    });
  }, []);

  const updateCartQty = useCallback((id: string, qty: number) => {
    setCart((currentCart) => {
      if (qty <= 0) {
        return currentCart.filter((item) => item.id !== id);
      }
      return currentCart.map((item) => {
        if (item.id === id) {
          if (qty > item.stok) {
            Alert.alert('Stok tidak cukup', `Stok hanya tersisa ${item.stok}.`);
            return item;
          }
          return { ...item, qty };
        }
        return item;
      });
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((currentCart) => currentCart.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const deleteTransaksi = useCallback((id: string) => {
    if (!isValidDocumentId(id)) {
      Alert.alert('Gagal menghapus', 'ID transaksi tidak valid.');
      return;
    }

    Alert.alert('Hapus transaksi', 'Yakin hapus transaksi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await withTimeout(deleteDoc(doc(db, 'tbtransaksi', id)), 'timeout hapus transaksi', 15000);
            await loadTransaksi();
          } catch (error) {
            console.log('Gagal hapus transaksi:', error);
            Alert.alert('Gagal menghapus', normalizeError(error));
          }
        },
      },
    ]);
  }, [loadTransaksi]);

  const deleteSemuaTransaksi = useCallback(() => {
    Alert.alert('Hapus semua riwayat', 'Tindakan ini akan menghapus semua transaksi.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Lanjut',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Konfirmasi akhir', 'Benar-benar hapus semua riwayat transaksi?', [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Hapus semua',
              style: 'destructive',
              onPress: async () => {
                try {
                  const snapshot = await withTimeout(
                    getDocs(collection(db, 'tbtransaksi')),
                    'timeout ambil transaksi untuk hapus',
                    15000
                  );

                  await Promise.all(snapshot.docs.map((entry) => deleteDoc(doc(db, 'tbtransaksi', entry.id))));
                  await loadTransaksi();
                } catch (error) {
                  console.log('Gagal hapus semua transaksi:', error);
                  Alert.alert('Gagal menghapus', normalizeError(error));
                }
              },
            },
          ]);
        },
      },
    ]);
  }, [loadTransaksi]);

  const processTransaction = useCallback(async (bayar: number, metodeBayar: string = 'tunai', kasir?: UserSession | null): Promise<Transaksi | null> => {
    if (cart.length === 0) return null;
    
    if (metodeBayar === 'tunai' && bayar < cartTotal) {
      Alert.alert('Pembayaran Kurang', 'Jumlah uang tunai kurang dari total belanja.');
      return null;
    }

    try {
      setSaving(true);
      const kembali = bayar - cartTotal;
      
      const payload = {
        waktu: serverTimestamp(),
        items: cart.map((item) => ({
          id: item.id,
          kode_obat: item.kode_obat,
          nama_obat: item.nama_obat,
          jenis_obat: item.jenis_obat,
          stok: item.stok,
          harga: item.harga,
          keterangan: item.keterangan,
          gambar_url: item.gambar_url,
          qty: item.qty,
        })),
        total_harga: cartTotal,
        bayar,
        kembali,
        metode_bayar: metodeBayar,
        ...(kasir ? { kasirId: kasir.id, kasirNama: kasir.namaLengkap } : {}),
      };

      // 1. Simpan Transaksi
      const docRef = await withTimeout(addDoc(collection(db, 'tbtransaksi'), payload), 'timeout simpan transaksi', 15000);
      
      const newTransaksi: Transaksi = {
        id: docRef.id,
        ...payload,
        waktu: new Date().toISOString(),
        kasirId: kasir?.id,
        kasirNama: kasir?.namaLengkap,
      };

      // 2. Potong Stok Obat
      const updatePromises = cart.map((item) => {
        if (!isValidDocumentId(item.id)) {
          throw new Error(`invalid-argument: ID dokumen obat ${item.nama_obat} tidak valid.`);
        }

        const sisaStok = item.stok - item.qty;
        return withTimeout(
          updateDoc(doc(db, 'tbobat', item.id), {
            stok: sisaStok,
            updated_at: serverTimestamp(),
          }),
          `timeout update stok ${item.nama_obat}`,
          15000
        );
      });
      await Promise.all(updatePromises);

      // Bersihkan keranjang dan refresh
      clearCart();
      await refreshData();
      
      return newTransaksi;
    } catch (error) {
      console.log('Gagal proses transaksi:', error);
      Alert.alert('Transaksi Gagal', normalizeError(error));
      return null;
    } finally {
      setSaving(false);
    }
  }, [cart, cartTotal, clearCart, refreshData]);

  const value = useMemo(
    () => ({
      dataObat,
      dataTransaksi,
      deleteObat,
      deleteTransaksi,
      deleteSemuaTransaksi,
      editId,
      errorMessage,
      form,
      cart,
      cartTotal,
      getObatById,
      isDarkMode: themeName === 'dark',
      loading,
      pilihGambar,
      refreshData,
      refreshing,
      resetForm,
      saving,
      setFormFromObat,
      simpanObat,
      stats,
      theme,
      toggleTheme,
      updateForm,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      processTransaction,
      loadTransaksi
    }),
    [
      dataObat,
      dataTransaksi,
      deleteObat,
      deleteTransaksi,
      deleteSemuaTransaksi,
      editId,
      errorMessage,
      form,
      cart,
      cartTotal,
      getObatById,
      loading,
      pilihGambar,
      refreshData,
      refreshing,
      resetForm,
      saving,
      setFormFromObat,
      simpanObat,
      stats,
      theme,
      toggleTheme,
      updateForm,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      processTransaction,
      loadTransaksi
    ],
  );

  return <ObatContext.Provider value={value}>{children}</ObatContext.Provider>;
}

export function useObat() {
  const context = useContext(ObatContext);

  if (!context) {
    throw new Error('useObat must be used inside ObatProvider');
  }

  return context;
}
