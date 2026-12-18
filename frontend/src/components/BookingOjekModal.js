import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';
import GojekMapView from './GojekMapView';

export default function BookingOjekModal({ visible, onClose, currentUser, userLocation, onOrderCreated }) {
  const [points, setPoints] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [selectedDest, setSelectedDest] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [catatan, setCatatan] = useState('');
  const [loadingPoints, setLoadingPoints] = useState(true);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [estimate, setEstimate] = useState(null);

  useEffect(() => {
    if (visible) {
      loadInitialData();
    }
  }, [visible]);

  const getDistanceSimple = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const loadInitialData = async () => {
    setLoadingPoints(true);
    try {
      const [ptsRes, drvsRes] = await Promise.all([
        api.getPoints({ tipe: 'jemput_tujuan' }),
        api.getDrivers('ojek')
      ]);

      if (ptsRes.success) {
        let sortedPoints = [...ptsRes.points];
        // Jika ada lokasi user (GPS HP), urutkan titik kampus terdekat dengan lokasi pengguna
        if (userLocation && userLocation.lat && userLocation.lng) {
          sortedPoints.sort((a, b) => {
            const distA = getDistanceSimple(userLocation.lat, userLocation.lng, a.lat, a.lng);
            const distB = getDistanceSimple(userLocation.lat, userLocation.lng, b.lat, b.lng);
            return distA - distB;
          });
        }
        setPoints(sortedPoints);
        if (sortedPoints.length >= 2) {
          setSelectedPickup(sortedPoints[0]);
          setSelectedDest(sortedPoints[1]);
        } else if (sortedPoints.length === 1) {
          setSelectedPickup(sortedPoints[0]);
        }
      }

      if (drvsRes.success && drvsRes.drivers.length > 0) {
        setDrivers(drvsRes.drivers);
        setSelectedDriver(drvsRes.drivers[0]);
      }
    } catch (err) {
      Alert.alert('Galat', 'Gagal memuat data titik dan driver');
    } finally {
      setLoadingPoints(false);
    }
  };

  useEffect(() => {
    if (selectedPickup && selectedDest && selectedPickup.id !== selectedDest.id) {
      calculateEstimate();
    } else {
      setEstimate(null);
    }
  }, [selectedPickup, selectedDest, selectedDriver]);

  const calculateEstimate = async () => {
    if (!selectedPickup || !selectedDest) return;
    setEstimating(true);
    try {
      const res = await api.estimatePrice({
        layanan: 'ojek',
        pickup_point_id: selectedPickup.id,
        destination_point_id: selectedDest.id,
        driver_id: selectedDriver?.id
      });
      if (res.success) {
        setEstimate(res.estimation);
      }
    } catch (err) {
      Alert.alert('Perhatian', err.message);
      setEstimate(null);
    } finally {
      setEstimating(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedPickup || !selectedDest) {
      Alert.alert('Peringatan', 'Silakan pilih titik jemput dan titik tujuan');
      return;
    }
    if (selectedPickup.id === selectedDest.id) {
      Alert.alert('Peringatan', 'Titik jemput dan tujuan tidak boleh sama');
      return;
    }
    if (!selectedDriver) {
      Alert.alert('Peringatan', 'Silakan pilih driver yang tersedia');
      return;
    }
    if (!estimate) {
      Alert.alert('Peringatan', 'Perkiraan tarif belum tersedia');
      return;
    }

    if (currentUser.saldo < estimate.total_harga) {
      Alert.alert(
        'Saldo Tidak Mencukupi',
        `Saldo Anda Rp${Math.floor(currentUser.saldo).toLocaleString('id-ID')}, dibutuhkan Rp${Math.floor(estimate.total_harga).toLocaleString('id-ID')}. Silakan isi saldo terlebih dahulu.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        userId: currentUser.id,
        driverId: selectedDriver.id,
        layanan: 'ojek',
        pickup_point_id: selectedPickup.id,
        destination_point_id: selectedDest.id,
        catatan: catatan || 'Pesan Ojek PusJek'
      });

      if (res.success) {
        Alert.alert('Berhasil', 'Pesanan ojek berhasil dibuat! Menunggu konfirmasi driver.');
        onOrderCreated(res.order);
        onClose();
      }
    } catch (err) {
      Alert.alert('Gagal Memesan', err.message);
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
            <View style={styles.headerTitleRow}>
              <View style={styles.badgeOjek}>
                <Ionicons name="bicycle" size={20} color={COLORS.highlight} />
              </View>
              <View>
                <Text style={styles.modalTitle}>Pesan Ojek Mahasiswa</Text>
                <Text style={styles.modalSubtitle}>Antar jemput resmi dan aman di area kampus</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          {loadingPoints ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Memuat titik kampus...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {/* Titik Jemput */}
              <Text style={styles.sectionLabel}>Titik Jemput (Lokasi Anda)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {points.map((pt) => {
                  const isSelected = selectedPickup?.id === pt.id;
                  return (
                    <TouchableOpacity
                      key={`pickup-${pt.id}`}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setSelectedPickup(pt)}
                    >
                      <Ionicons
                        name="location"
                        size={14}
                        color={isSelected ? COLORS.primary : COLORS.textMuted}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {pt.nama}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Titik Tujuan */}
              <Text style={styles.sectionLabel}>Titik Tujuan</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {points.map((pt) => {
                  const isSelected = selectedDest?.id === pt.id;
                  return (
                    <TouchableOpacity
                      key={`dest-${pt.id}`}
                      style={[styles.chip, isSelected && styles.chipActiveOrange]}
                      onPress={() => setSelectedDest(pt)}
                    >
                      <Ionicons
                        name="flag"
                        size={14}
                        color={isSelected ? COLORS.accent : COLORS.textMuted}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.chipText, isSelected && styles.chipTextActiveOrange]}>
                        {pt.nama}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Interactive Gojek Route Map */}
              <View style={{ marginBottom: SPACING.md }}>
                <GojekMapView
                  pickup={selectedPickup}
                  destination={selectedDest}
                  driverLocation={selectedDriver}
                  userLocation={userLocation}
                  height={190}
                />
              </View>

              {/* Driver Selection */}
              <Text style={styles.sectionLabel}>Pilih Driver Kampus</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {drivers.map((drv) => {
                  const isSelected = selectedDriver?.id === drv.id;
                  return (
                    <TouchableOpacity
                      key={`drv-${drv.id}`}
                      style={[styles.driverCard, isSelected && styles.driverCardActive]}
                      onPress={() => setSelectedDriver(drv)}
                    >
                      <View style={styles.driverCardHeader}>
                        <Ionicons name="person-circle" size={32} color={isSelected ? COLORS.primary : COLORS.textMuted} />
                        <View style={{ marginLeft: 8 }}>
                          <Text style={styles.driverName}>{drv.nama}</Text>
                          <Text style={styles.driverMotor}>{drv.kendaraan}</Text>
                        </View>
                      </View>
                      <View style={styles.driverCardFooter}>
                        <View style={styles.ratingRow}>
                          <Ionicons name="star" size={14} color="#F59E0B" />
                          <Text style={styles.ratingText}>{drv.rating_ojek} (Ojek)</Text>
                        </View>
                        <Text style={styles.capacityBadge}>{drv.kapasitas_badge}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Price Breakdown / Ringkasan Harga (DESIGN 3.6) */}
              {estimate && (
                <View style={styles.priceSummaryCard}>
                  <View style={styles.summaryTitleRow}>
                    <Text style={styles.summaryTitle}>Ringkasan Tarif</Text>
                    <View style={styles.lockedBadge}>
                      <Ionicons name="lock-closed" size={12} color={COLORS.primary} />
                      <Text style={styles.lockedBadgeText}>Harga Dikunci</Text>
                    </View>
                  </View>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Tarif Dasar ({estimate.zone?.nama || 'Zona Kampus'})</Text>
                    <Text style={styles.summaryVal}>Rp{estimate.tarif_dasar.toLocaleString('id-ID')}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Jarak {estimate.jarak_km} km x Rp{estimate.zone?.tarif_per_km.toLocaleString('id-ID')}</Text>
                    <Text style={styles.summaryVal}>Rp{estimate.tarif_jarak.toLocaleString('id-ID')}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total Tarif</Text>
                    <Text style={styles.totalVal}>Rp{estimate.total_harga.toLocaleString('id-ID')}</Text>
                  </View>

                  <View style={styles.noticeBox}>
                    <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.noticeText}>
                      Saldo akan ditahan Rp{estimate.total_harga.toLocaleString('id-ID')} dan hanya ditransfer ke driver setelah Anda mengonfirmasi sampai.
                    </Text>
                  </View>
                </View>
              )}

              {/* Booking CTA Button (DESIGN 3.1 & 5.1) */}
              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (!estimate || submitting) && styles.submitBtnDisabled
                ]}
                disabled={!estimate || submitting}
                onPress={handleBooking}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="bicycle" size={20} color="#FFF" style={{ marginRight: 8 }} />
                    <Text style={styles.submitBtnText}>
                      {estimate
                        ? `Pesan Ojek • Rp${estimate.total_harga.toLocaleString('id-ID')}`
                        : 'Pilih Titik Antar'}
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
    backgroundColor: 'rgba(18, 37, 74, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeOjek: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.highlightSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  modalSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  closeBtn: {
    padding: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F3F4F6',
  },
  loadingBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.textMuted,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  chipsScroll: {
    marginBottom: SPACING.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  chipActiveOrange: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.ink,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  chipTextActiveOrange: {
    color: COLORS.accent,
    fontWeight: '600',
  },
  driverCard: {
    width: 200,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 10,
  },
  driverCardActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  driverCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  driverName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  driverMotor: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  driverCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.ink,
    marginLeft: 3,
  },
  capacityBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.success,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priceSummaryCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  lockedBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.primaryDark,
    lineHeight: 15,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    height: 50,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

