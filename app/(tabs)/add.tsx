import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ApotekScreen } from '@/components/apotek-screen';
import { useObat } from '@/contexts/obat-context';

export default function AddObatScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const {
    editId,
    form,
    getObatById,
    pilihGambar,
    resetForm,
    saving,
    setFormFromObat,
    simpanObat,
    theme,
    updateForm,
  } = useObat();
  const colors = theme.colors;

  useEffect(() => {
    if (!params.id) {
      return;
    }

    const obat = getObatById(params.id);
    if (obat) {
      setFormFromObat(obat);
    }
  }, [getObatById, params.id, setFormFromObat]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.keyboard, { backgroundColor: colors.background }]}>
      <ApotekScreen
        title={editId ? 'Edit Obat' : 'Tambah Obat'}
        subtitle="Gambar dipilih dari galeri pengguna dan disimpan tanpa Firebase Storage agar tetap cocok untuk plan gratis.">
        <View style={[styles.formPanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <FormInput
            label="Kode obat"
            placeholder="O001"
            value={form.kode_obat}
            onChangeText={(value) => updateForm('kode_obat', value)}
          />
          <FormInput
            label="Nama obat"
            placeholder="Paracetamol"
            value={form.nama_obat}
            onChangeText={(value) => updateForm('nama_obat', value)}
          />
          <FormInput
            label="Jenis obat"
            placeholder="Tablet / Sirup / Kapsul"
            value={form.jenis_obat}
            onChangeText={(value) => updateForm('jenis_obat', value)}
          />

          <View style={styles.row}>
            <FormInput
              keyboardType="numeric"
              label="Stok"
              placeholder="0"
              value={form.stok}
              wrapperStyle={styles.rowInput}
              onChangeText={(value) => updateForm('stok', value.replace(/[^0-9]/g, ''))}
            />
            <FormInput
              keyboardType="numeric"
              label="Harga"
              placeholder="15000"
              value={form.harga}
              wrapperStyle={styles.rowInput}
              onChangeText={(value) => updateForm('harga', value.replace(/[^0-9]/g, ''))}
            />
          </View>

          <FormInput
            multiline
            label="Keterangan"
            placeholder="Contoh: Obat pereda nyeri"
            value={form.keterangan}
            inputStyle={styles.textArea}
            onChangeText={(value) => updateForm('keterangan', value)}
          />

          <View style={styles.imageHeader}>
            <Text style={[styles.label, { color: colors.text }]}>Gambar obat</Text>
            <Pressable style={[styles.pickButton, { backgroundColor: colors.primarySoft }]} onPress={pilihGambar}>
              <MaterialCommunityIcons color={colors.primary} name="image-plus" size={20} />
              <Text style={[styles.pickText, { color: colors.primary }]}>Pilih dari galeri</Text>
            </Pressable>
          </View>

          {form.gambar_url ? (
            <Image source={{ uri: form.gambar_url }} style={styles.previewImage} />
          ) : (
            <View style={[styles.emptyImage, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
              <MaterialCommunityIcons color={colors.muted} name="image-outline" size={36} />
              <Text style={[styles.emptyImageText, { color: colors.muted }]}>Belum ada gambar</Text>
            </View>
          )}

          <View style={styles.actionRow}>
            <Pressable
              disabled={saving}
              style={[styles.saveButton, { backgroundColor: colors.primary }, saving && styles.disabled]}
              onPress={simpanObat}>
              {saving ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <>
                  <MaterialCommunityIcons color={colors.primaryText} name="content-save-outline" size={21} />
                  <Text style={[styles.saveText, { color: colors.primaryText }]}>
                    {editId ? 'Update Obat' : 'Simpan Obat'}
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              disabled={saving}
              style={[styles.resetButton, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
              onPress={resetForm}>
              <MaterialCommunityIcons color={colors.text} name="refresh" size={21} />
            </Pressable>
          </View>
        </View>
      </ApotekScreen>
    </KeyboardAvoidingView>
  );
}

function FormInput({
  inputStyle,
  label,
  wrapperStyle,
  ...props
}: React.ComponentProps<typeof TextInput> & {
  label: string;
  wrapperStyle?: object;
  inputStyle?: object;
}) {
  const { theme } = useObat();
  const colors = theme.colors;

  return (
    <View style={[styles.field, wrapperStyle]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            backgroundColor: colors.surfaceAlt,
            borderColor: colors.border,
            color: colors.text,
          },
          inputStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  formPanel: {
    borderRadius: 8,
    borderWidth: 1,
    gap: 13,
    padding: 14,
  },
  field: {
    gap: 7,
  },
  label: {
    fontSize: 13,
    fontWeight: '900',
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  rowInput: {
    flex: 1,
  },
  textArea: {
    minHeight: 94,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  imageHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pickButton: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 7,
    minHeight: 42,
    paddingHorizontal: 12,
  },
  pickText: {
    fontSize: 13,
    fontWeight: '900',
  },
  previewImage: {
    borderRadius: 8,
    height: 210,
    width: '100%',
  },
  emptyImage: {
    alignItems: 'center',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 1,
    height: 160,
    justifyContent: 'center',
  },
  emptyImageText: {
    fontWeight: '800',
    marginTop: 7,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 52,
  },
  saveText: {
    fontWeight: '900',
  },
  resetButton: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    width: 54,
  },
  disabled: {
    opacity: 0.7,
  },
});
