import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function DriverRegistrationModal({ visible, currentUser, onClose, onRegistered }) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [existingProfile, setExistingProfile] = useState(null);

  // Form states
  const [platNomor, setPlatNomor] = useState('D 3456 KMP');
  const [kendaraan, setKendaraan] = useState('Honda Vario 125');
  const [areaLayanan, setAreaLayanan] = useState('Seluruh Kampus & Asrama');
  
  // Document photos
  const [fotoUrl, setFotoUrl] = useState(currentUser?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400');
  const [ktmUrl, setKtmUrl] = useState('https://images.unsplash.com/photo-1544717305-2782549b5136?w=400');
  const [simUrl, setSimUrl] = useState('https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=400');
  const [stnkUrl, setStnkUrl] = useState('https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400');

  useEffect(() => {
    if (visible && currentUser) {
      checkProfile();
    }
  }, [visible, currentUser]);

  const checkProfile = async () => {
    setLoading(true);
    try {
      const res = await api.getUserProfile(currentUser.id);
      if (res.success && res.driverProfile) {
        setExistingProfile(res.driverProfile);
        setPlatNomor(res.driverProfile.plat_nomor || 'D 3456 KMP');
        setKendaraan(res.driverProfile.kendaraan || 'Honda Vario 125');
        if (res.driverProfile.ktm_url) setKtmUrl(res.driverProfile.ktm_url);
        if (res.driverProfile.sim_url) setSimUrl(res.driverProfile.sim_url);
        if (res.driverProfile.stnk_url) setStnkUrl(res.driverProfile.stnk_url);
      } else {
        setExistingProfile(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!platNomor.trim() || !kendaraan.trim()) {
      Alert.alert('Peringatan', 'Silakan lengkapi plat nomor dan merk kendaraan.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.registerDriver({
        userId: currentUser.id,
        plat_nomor: platNomor.trim().toUpperCase(),
        kendaraan: kendaraan.trim(),
        area_layanan: areaLayanan.trim(),
        foto_url: fotoUrl,
        ktm_url: ktmUrl,
        sim_url: simUrl,
        stnk_url: stnkUrl,
      });

      if (res.success) {
        Alert.alert(
          'Pendaftaran Berhasil Terkirim! 🚀',
          'Berkas Anda telah masuk antrean verifikasi Admin Biro Kampus. Admin akan meninjau dan melakukan ACC.'
        );
        checkProfile();
        onRegistered && onRegistered();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.badgeGojek}>
                <Ionicons name="bicycle" size={22} color={COLORS.highlight} />
              </View>
              <View>
                <Text style={styles.title}>Daftar Mitra Driver Kampus</Text>
                <Text style={styles.subtitle}>Daftar resmi ala Gojek khusus mahasiswa aktif</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Memeriksa status pendaftaran...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
              {/* Status Alert Banner */}
              {existingProfile && (
                <View style={[
                  styles.statusAlert,
                  existingProfile.status_verifikasi === 'approved' && { backgroundColor: '#E8F5E9', borderColor: COLORS.success },
                  existingProfile.status_verifikasi === 'pending' && { backgroundColor: '#FEF3D9', borderColor: '#F9B233' },
                  existingProfile.status_verifikasi === 'rejected' && { backgroundColor: '#FFEBEE', borderColor: COLORS.danger },
                ]}>
                  <Ionicons
                    name={
                      existingProfile.status_verifikasi === 'approved' ? 'checkmark-circle' :
                      existingProfile.status_verifikasi === 'pending' ? 'time' : 'alert-circle'
                    }
                    size={24}
                    color={
                      existingProfile.status_verifikasi === 'approved' ? COLORS.success :
                      existingProfile.status_verifikasi === 'pending' ? '#B45309' : COLORS.danger
                    }
                    style={{ marginRight: 10 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.statusAlertTitle}>
                      Status: {existingProfile.status_verifikasi?.toUpperCase()}
                    </Text>
                    <Text style={styles.statusAlertText}>
                      {existingProfile.status_verifikasi === 'approved'
                        ? 'Akun driver Anda sudah aktif dan disetujui Admin! Beralih ke Mode Driver untuk mulai menerima order.'
                        : existingProfile.status_verifikasi === 'pending'
                        ? 'Pendaftaran Anda sedang ditinjau oleh Admin Biro Kampus. Harap tunggu proses ACC.'
                        : `Pendaftaran Ditolak: "${existingProfile.alasan_verifikasi || 'Dokumen belum lengkap'}". Anda dapat memperbaiki dokumen dan mengajukan ulang di bawah ini.`}
                    </Text>
                  </View>
                </View>
              )}

              {/* Data Mahasiswa (Auto-filled) */}
              <View style={styles.sectionCard}>
                <Text style={styles.sectionHeader}>1. DATA DIRI MAHASISWA</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Nama Lengkap:</Text>
                  <Text style={styles.infoVal}>{currentUser?.nama}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>NIM / Fakultas:</Text>
                  <Text style={styles.infoVal}>{currentUser?.nim || '13521045'} • {currentUser?.fakultas || 'STEI'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Email Kampus:</Text>
                  <Text style={styles.infoVal}>{currentUser?.email}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Nomor WhatsApp:</Text>
                  <Text style={styles.infoVal}>{currentUser?.phone}</Text>
                </View>
              </View>

              {/* Data Kendaraan */}
              <View style={styles.sectionCard}>
                <Text style={styles.sectionHeader}>2. KENDARAAN OPERASIONAL</Text>

                <Text style={styles.inputLabel}>Merk / Model Motor:</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Contoh: Honda Vario 125 / Yamaha NMAX / Beat"
                  value={kendaraan}
                  onChangeText={setKendaraan}
                />

                <Text style={styles.inputLabel}>Nomor Plat Motor:</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Contoh: D 4521 ABC"
                  autoCapitalize="characters"
                  value={platNomor}
                  onChangeText={setPlatNomor}
                />

                <Text style={styles.inputLabel}>Area Layanan Prioritas:</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Contoh: Seluruh Kampus & Asrama"
                  value={areaLayanan}
                  onChangeText={setAreaLayanan}
                />
              </View>

              {/* Dokumen Persyaratan (KTM, SIM C, STNK) */}
              <View style={styles.sectionCard}>
                <Text style={styles.sectionHeader}>3. BERKAS PERSYARATAN RESMI</Text>
                <Text style={styles.sectionSub}>Wajib menyertakan KTM aktif, SIM C, dan STNK kendaraan</Text>

                {/* KTM */}
                <View style={styles.docItem}>
                  <View style={styles.docInfo}>
                    <Ionicons name="card" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docTitle}>Kartu Tanda Mahasiswa (KTM)</Text>
                      <Text style={styles.docStatus}>Terlampir untuk verifikasi status aktif</Text>
                    </View>
                  </View>
                  <Image source={{ uri: ktmUrl }} style={styles.docThumb} />
                </View>

                {/* SIM C */}
                <View style={styles.docItem}>
                  <View style={styles.docInfo}>
                    <Ionicons name="newspaper" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docTitle}>Surat Izin Mengemudi (SIM C)</Text>
                      <Text style={styles.docStatus}>Memastikan keselamatan penumpang kampus</Text>
                    </View>
                  </View>
                  <Image source={{ uri: simUrl }} style={styles.docThumb} />
                </View>

                {/* STNK */}
                <View style={styles.docItem}>
                  <View style={styles.docInfo}>
                    <Ionicons name="document-text" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docTitle}>STNK Motor Sesuai Plat</Text>
                      <Text style={styles.docStatus}>Bukti kepemilikan / legalitas kendaraan</Text>
                    </View>
                  </View>
                  <Image source={{ uri: stnkUrl }} style={styles.docThumb} />
                </View>
              </View>

              {/* Submit CTA */}
              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (submitting || existingProfile?.status_verifikasi === 'approved') && styles.submitBtnDisabled
                ]}
                disabled={submitting || existingProfile?.status_verifikasi === 'approved'}
                onPress={handleSubmit}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload" size={18} color="#FFF" style={{ marginRight: 8 }} />
                    <Text style={styles.submitBtnText}>
                      {existingProfile?.status_verifikasi === 'rejected'
                        ? 'Ajukan Ulang Pendaftaran'
                        : existingProfile?.status_verifikasi === 'pending'
                        ? 'Perbarui Dokumen Pendaftaran'
                        : existingProfile?.status_verifikasi === 'approved'
                        ? 'Pendaftaran Sudah Disetujui'
                        : 'Kirim Pendaftaran Driver'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 37, 74, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeGojek: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.highlightSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  closeBtn: {
    padding: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F3F4F6',
  },
  loadingBox: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.textMuted,
  },
  statusAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  statusAlertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  statusAlertText: {
    fontSize: 11,
    color: COLORS.ink,
    marginTop: 2,
    lineHeight: 16,
  },
  sectionCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.ink,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  docInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  docTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  docStatus: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  docThumb: {
    width: 60,
    height: 45,
    borderRadius: RADIUS.sm,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
