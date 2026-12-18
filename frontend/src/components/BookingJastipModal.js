import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function BookingJastipModal({ visible, onClose, item, currentUser, userLocation, onOrderCreated }) {
  const [points, setPoints] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [qty, setQty] = useState(1);
  const [catatan, setCatatan] = useState('');
  const [loading, setLoading] = useState(true);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [estimate, setEstimate] = useState(null);

  useEffect(() => {
    if (visible && item) {
      setQty(1);
      loadPoints();
    }
  }, [visible, item]);

  const loadPoints = async () => {
    setLoading(true);
    try {
      const res = await api.getPoints({ tipe: 'jemput_tujuan' });
      if (res.success && res.points.length > 0) {
        let pts = [...res.points];
        if (userLocation && userLocation.lat && userLocation.lng) {
          pts.sort((a, b) => {
            const da = Math.hypot(a.lat - userLocation.lat, a.lng - userLocation.lng);
            const db = Math.hypot(b.lat - userLocation.lat, b.lng - userLocation.lng);
            return da - db;
          });
        }
        setPoints(pts);
        // Default to personal spot or first spot
        const defaultPt = pts.find(p => p.id === currentUser?.titik_pribadi_id) || pts[0];
        setSelectedPickup(defaultPt);
      }
    } catch (err) {
      Alert.alert('Galat', 'Gagal memuat daftar titik jemput');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (item && selectedPickup) {
      calcEstimate();
    }
  }, [item, selectedPickup, qty]);

  const calcEstimate = async () => {
    if (!item || !selectedPickup) return;
    setEstimating(true);
    try {
      const res = await api.estimatePrice({
        layanan: 'jastip',
        pickup_point_id: selectedPickup.id,
        warung_point_id: item.warung_point_id,
        driver_id: item.driver_id,
        items: [
          {
            catalog_item_id: item.id,
            nama_item: item.nama_item,
            harga_beli: item.harga_beli,
            upah_jastip: item.upah_jastip,
            jumlah: qty
          }
        ]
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
    if (!item || !selectedPickup || !estimate) return;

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
        driverId: item.driver_id,
        layanan: 'jastip',
        pickup_point_id: selectedPickup.id,
        warung_point_id: item.warung_point_id,
        catatan: catatan || 'Titip Jastip Makanan',
        items: [
          {
            catalog_item_id: item.id,
            nama_item: item.nama_item,
            harga_beli: item.harga_beli,
            upah_jastip: item.upah_jastip,
            jumlah: qty,
            catatan: catatan
          }
        ]
      });

      if (res.success) {
        Alert.alert('Berhasil', 'Pesanan jastip berhasil dibuat! Driver memiliki waktu 2 menit untuk konfirmasi.');
        onOrderCreated(res.order);
        onClose();
      }
    } catch (err) {
      Alert.alert('Gagal Menitip', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!item) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.badgeJastip}>
                <Ionicons name="bag-handle" size={20} color={COLORS.accent} />
              </View>
              <View>
                <Text style={styles.modalTitle}>Titip Makanan Kampus</Text>
                <Text style={styles.modalSubtitle}>Driver membelikan dan mengantar langsung</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Food item preview */}
            <View style={styles.itemCard}>
              <Image source={{ uri: item.foto_url }} style={styles.itemImg} />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.nama_item}</Text>
                <Text style={styles.warungText}>{item.warung_nama || 'Warung Sumber'}</Text>
                <Text style={styles.priceTag}>
                  Rp{item.harga_beli.toLocaleString('id-ID')}
                  <Text style={styles.upahTag}> + upah Rp{item.upah_jastip.toLocaleString('id-ID')}/porsi</Text>
                </Text>
                <Text style={styles.slotText}>
                  Tersedia: {item.slot_harian - item.slot_terpakai} porsi lagi hari ini
                </Text>
              </View>
            </View>

            {/* Quantity Selector */}
            <View style={styles.qtyContainer}>
              <Text style={styles.sectionLabel}>Jumlah Pesanan</Text>
              <View style={styles.qtyCounter}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQty(Math.max(1, qty - 1))}
                  disabled={qty <= 1}
                >
                  <Ionicons name="remove" size={18} color={qty <= 1 ? '#CCC' : COLORS.ink} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{qty}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQty(Math.min(item.slot_harian - item.slot_terpakai, qty + 1))}
                  disabled={qty >= (item.slot_harian - item.slot_terpakai)}
                >
                  <Ionicons name="add" size={18} color={COLORS.ink} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Pickup Point Selection */}
            <Text style={styles.sectionLabel}>Titik Pengantaran (Tempat Anda Menunggu)</Text>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 10 }} />
            ) : (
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
            )}

            {/* Price Breakdown (DESIGN 3.6 & 5.1) */}
            {estimate && (
              <View style={styles.priceSummaryCard}>
                <View style={styles.summaryTitleRow}>
                  <Text style={styles.summaryTitle}>Rincian Pembayaran</Text>
                  <View style={styles.lockedBadge}>
                    <Ionicons name="lock-closed" size={12} color={COLORS.primary} />
                    <Text style={styles.lockedBadgeText}>Harga Dikunci</Text>
                  </View>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Harga Beli ({qty}x)</Text>
                  <Text style={styles.summaryVal}>Rp{estimate.harga_beli.toLocaleString('id-ID')}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Upah Jastip ({qty}x)</Text>
                  <Text style={styles.summaryVal}>Rp{estimate.upah_jastip.toLocaleString('id-ID')}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Ongkos Kirim ({estimate.jarak_km} km)</Text>
                  <Text style={styles.summaryVal}>Rp{estimate.ongkir.toLocaleString('id-ID')}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.totalLabel}>Total Ditahan</Text>
                  <Text style={styles.totalVal}>Rp{estimate.total_harga.toLocaleString('id-ID')}</Text>
                </View>

                <View style={styles.noticeBox}>
                  <Ionicons name="information-circle" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.noticeText}>
                    Harga terkunci saat driver menerima. Driver dapat menyertakan foto struk pembelian saat status 'Sudah Dibeli'.
                  </Text>
                </View>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitBtn, (!estimate || submitting) && styles.submitBtnDisabled]}
              disabled={!estimate || submitting}
              onPress={handleBooking}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Ionicons name="bag-check" size={20} color="#FFF" style={{ marginRight: 8 }} />
                  <Text style={styles.submitBtnText}>
                    {estimate
                      ? `Titip Sekarang • Rp${estimate.total_harga.toLocaleString('id-ID')}`
                      : 'Menghitung Total...'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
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
  badgeJastip: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentSoft,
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
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  itemImg: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.md,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  warungText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginVertical: 2,
  },
  priceTag: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.accent,
  },
  upahTag: {
    fontSize: 11,
    fontWeight: '400',
    color: COLORS.textMuted,
  },
  slotText: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
    marginTop: 2,
  },
  qtyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  qtyCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.md,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyBtn: {
    padding: 6,
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    marginHorizontal: 12,
  },
  chipsScroll: {
    marginTop: SPACING.xs,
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
  chipText: {
    fontSize: 13,
    color: COLORS.ink,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '600',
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
    backgroundColor: COLORS.accent,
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

