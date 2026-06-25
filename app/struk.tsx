import * as Print from 'expo-print';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { db } from '@/config/firebase';

const MONO = Platform.select({ ios: 'Courier', default: 'monospace' });

type CartItem = {
  id: string;
  nama_obat: string;
  harga: number;
  qty: number;
};

type Transaksi = {
  id: string;
  waktu: string;
  items: CartItem[];
  total_harga: number;
  bayar: number;
  kembali: number;
  metode_bayar?: string;
};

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

  return new Date().toISOString();
}

function isValidDocumentId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && !id.includes('/');
}

function mapItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      id: parseString(item.id),
      nama_obat: parseString(item.nama_obat),
      harga: parseNumber(item.harga),
      qty: parseNumber(item.qty),
    }))
    .filter((item) => item.id && item.nama_obat && item.qty > 0);
}

export default function StrukScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [transaksi, setTransaksi] = useState<Transaksi | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    fetchTransaksi(String(id));
  }, [id]);

  async function fetchTransaksi(docId: string) {
    try {
      const safeDocId = docId.trim();

      if (!isValidDocumentId(safeDocId)) {
        throw new Error('invalid-argument: ID transaksi tidak valid.');
      }

      const docRef = doc(db, 'tbtransaksi', safeDocId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setTransaksi({
          id: snap.id,
          waktu: parseDateValue(data.waktu),
          items: mapItems(data.items),
          total_harga: parseNumber(data.total_harga),
          bayar: parseNumber(data.bayar),
          kembali: parseNumber(data.kembali),
          metode_bayar: parseString(data.metode_bayar) || 'TUNAI',
        });
      }
    } catch (err) {
      console.log('Gagal load struk:', err);
      Alert.alert('Error', 'Gagal memuat data struk.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text style={styles.loadingText}>Memuat struk...</Text>
      </View>
    );
  }

  if (!transaksi) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={{ color: '#94a3b8' }}>Struk tidak ditemukan.</Text>
        <TouchableOpacity style={{ marginTop: 16 }} onPress={() => router.back()}>
          <Text style={{ color: '#0284c7', fontWeight: 'bold' }}>← Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const tanggal = new Date(transaksi.waktu).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const jam = new Date(transaksi.waktu).toLocaleTimeString('id-ID');
  const metode = (transaksi.metode_bayar || 'TUNAI').toUpperCase();

  const buatHtmlStruk = () => {
    const itemsHtml = transaksi.items
      .map(
        (item) => `
        <tr>
          <td style="padding:4px 0;">${item.nama_obat}</td>
          <td style="text-align:right;padding:4px 0;">${item.qty}x</td>
          <td style="text-align:right;padding:4px 0;">${item.harga.toLocaleString('id-ID')}</td>
          <td style="text-align:right;padding:4px 0;font-weight:bold;">${(item.qty * item.harga).toLocaleString('id-ID')}</td>
        </tr>`
      )
      .join('');

    return `<html>
      <head>
        <meta charset="utf-8"/>
        <style>
          body{font-family:'Courier New',Courier,monospace;margin:0;padding:16px;background:#fff;color:#000;font-size:13px;}
          .w{width:280px;margin:0 auto;}
          .c{text-align:center;}
          h2{margin:0 0 4px 0;font-size:17px;}
          p{margin:2px 0;font-size:11px;}
          hr{border:none;border-top:1px dashed #000;margin:10px 0;}
          table{width:100%;border-collapse:collapse;font-size:12px;}
          .r{display:flex;justify-content:space-between;margin:3px 0;font-size:12px;}
          .b{font-weight:bold;font-size:15px;}
          .f{text-align:center;margin-top:18px;font-size:11px;}
        </style>
      </head>
      <body>
        <div class="w">
          <div class="c"><h2>APOTEK SEHAT</h2><p>Jl. React Native No. 1</p><p>Telp: 0812-3456-7890</p></div>
          <hr/>
          <p>Tgl: ${tanggal}</p><p>Jam: ${jam}</p>
          <p>No: #${transaksi.id.substring(0, 8).toUpperCase()}</p>
          <p>Metode: ${metode}</p>
          <hr/>
          <table><tbody>${itemsHtml}</tbody></table>
          <hr/>
          <div class="r b"><span>TOTAL</span><span>Rp ${transaksi.total_harga.toLocaleString('id-ID')}</span></div>
          <div class="r"><span>Bayar (${metode})</span><span>Rp ${transaksi.bayar.toLocaleString('id-ID')}</span></div>
          <div class="r"><span>Kembali</span><span>Rp ${transaksi.kembali.toLocaleString('id-ID')}</span></div>
          <hr/>
          <div class="f"><p>Terima Kasih</p><p>Semoga Lekas Sembuh</p></div>
        </div>
      </body>
	    </html>`;
  };

  const cetakStruk = async () => {
    try {
      await Print.printAsync({
        html: buatHtmlStruk(),
        width: 340,
      });
    } catch (err) {
      console.log('Gagal cetak struk:', err);
      Alert.alert('Error', 'Gagal mencetak struk.');
    }
  };

  const cetakPdf = async () => {
    try {
      const html = buatHtmlStruk();
      const file = await Print.printToFileAsync({ html, base64: false, width: 340 });
      const tersedia = await Sharing.isAvailableAsync();
      if (tersedia) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Bagikan Struk Belanja',
        });
      } else {
        Alert.alert('PDF Berhasil', file.uri);
      }
    } catch (err) {
      console.log('Gagal cetak PDF:', err);
      Alert.alert('Error', 'Gagal mencetak struk PDF.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Struk Belanja</Text>
        <View style={{ width: 80 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Receipt Card */}
        <View style={styles.receipt}>
          <Text style={[styles.rCenter, { fontSize: 18, fontWeight: 'bold' }]}>
            APOTEK SEHAT
          </Text>
          <Text style={styles.rCenter}>Jl. React Native No. 1</Text>
          <Text style={styles.rCenter}>Telp: 0812-3456-7890</Text>

          <Text style={styles.rDash}>- - - - - - - - - - - - - - -</Text>

          <Text style={styles.rText}>Tgl  : {tanggal}</Text>
          <Text style={styles.rText}>Jam  : {jam}</Text>
          <Text style={styles.rText}>
            No   : #{transaksi.id.substring(0, 8).toUpperCase()}
          </Text>
          <Text style={styles.rText}>Bayar: {metode}</Text>

          <Text style={styles.rDash}>- - - - - - - - - - - - - - -</Text>

          {transaksi.items.map((item, idx) => (
            <View key={idx} style={{ marginBottom: 6 }}>
              <Text style={styles.rText}>{item.nama_obat}</Text>
              <View style={styles.rRow}>
                <Text style={styles.rText}>
                  {'  '}
                  {item.qty} x {item.harga.toLocaleString('id-ID')}
                </Text>
                <Text style={styles.rText}>
                  {(item.qty * item.harga).toLocaleString('id-ID')}
                </Text>
              </View>
            </View>
          ))}

          <Text style={styles.rDash}>- - - - - - - - - - - - - - -</Text>

          <View style={[styles.rRow, { marginVertical: 4 }]}>
            <Text style={[styles.rText, { fontWeight: 'bold', fontSize: 16 }]}>
              TOTAL
            </Text>
            <Text style={[styles.rText, { fontWeight: 'bold', fontSize: 16 }]}>
              Rp {transaksi.total_harga.toLocaleString('id-ID')}
            </Text>
          </View>
          <View style={styles.rRow}>
            <Text style={styles.rText}>Bayar ({metode})</Text>
            <Text style={styles.rText}>
              Rp {transaksi.bayar.toLocaleString('id-ID')}
            </Text>
          </View>
          <View style={styles.rRow}>
            <Text style={styles.rText}>Kembali</Text>
            <Text style={styles.rText}>
              Rp {transaksi.kembali.toLocaleString('id-ID')}
            </Text>
          </View>

          <Text style={styles.rDash}>- - - - - - - - - - - - - - -</Text>

          <Text style={[styles.rCenter, { marginTop: 10 }]}>Terima Kasih</Text>
          <Text style={styles.rCenter}>Semoga Lekas Sembuh 😊</Text>
        </View>

        <View style={styles.actionGroup}>
          <TouchableOpacity style={styles.printBtn} onPress={cetakStruk}>
            <Text style={styles.actionBtnText}>Cetak Struk</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pdfBtn} onPress={cetakPdf}>
            <Text style={styles.actionBtnText}>Simpan PDF</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94a3b8', marginTop: 12 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? 45 : 55,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  backBtn: { width: 80 },
  backText: { color: '#38bdf8', fontWeight: 'bold', fontSize: 15 },
  topTitle: { color: '#f1f5f9', fontWeight: 'bold', fontSize: 16 },
  content: { padding: 20, alignItems: 'center' },
  receipt: {
    backgroundColor: '#ffffff',
    width: 295,
    padding: 18,
    borderRadius: 6,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    marginBottom: 28,
  },
  rCenter: {
    fontFamily: MONO,
    color: '#000',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  rText: {
    fontFamily: MONO,
    color: '#000',
    fontSize: 13,
    lineHeight: 20,
  },
  rDash: {
    fontFamily: MONO,
    color: '#555',
    fontSize: 11,
    textAlign: 'center',
    marginVertical: 8,
  },
  rRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionGroup: {
    gap: 10,
    marginBottom: 40,
    width: 295,
  },
  printBtn: {
    alignItems: 'center',
    backgroundColor: '#16a34a',
    borderRadius: 10,
    padding: 15,
  },
  pdfBtn: {
    alignItems: 'center',
    backgroundColor: '#0284c7',
    borderRadius: 10,
    padding: 15,
  },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
