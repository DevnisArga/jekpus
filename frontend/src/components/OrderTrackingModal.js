import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';
import GojekMapView from './GojekMapView';

export default function OrderTrackingModal({
  visible,
  orderId,
  currentUser,
  userLocation,
  onClose,
  onOrderUpdated,
  onOpenDispute,
  onOpenReview
}) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [codeDigits, setCodeDigits] = useState('');
  const [showAuditLogs, setShowAuditLogs] = useState(false);

  useEffect(() => {
    if (visible && orderId) {
      loadOrderDetail();
      const interval = setInterval(loadOrderDetail, 4000); // Polling for real-time status updates
      return () => clearInterval(interval);
    }
  }, [visible, orderId]);

  const loadOrderDetail = async () => {
    try {
      const res = await api.getOrderDetail(orderId);
      if (res.success) {
        setOrder(res.order);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  const isCustomer = currentUser?.id === order?.user_id;
  const isDriver = currentUser?.role === 'driver' || currentUser?.id === order?.driver_id;

  // Stepper timeline definition (PRD Section 8, DESIGN 3.7)
  const ojekSteps = [
    { key: 'MENUNGGU_DRIVER', label: 'Menunggu Driver' },
    { key: 'DITERIMA', label: 'Diterima' },
    { key: 'DI_TITIK_JEMPUT', label: 'Di Titik Jemput' },
    { key: 'DALAM_PERJALANAN', label: 'Dalam Perjalanan' },
    { key: 'SAMPAI', label: 'Sampai di Tujuan' },
    { key: 'SELESAI', label: 'Selesai' }
  ];

  const jastipSteps = [
    { key: 'MENUNGGU_DRIVER', label: 'Menunggu Driver' },
    { key: 'DITERIMA', label: 'Diterima' },
    { key: 'SUDAH_DIBELI', label: 'Sudah Dibeli' },
    { key: 'DALAM_PENGANTARAN', label: 'Dalam Pengantaran' },
    { key: 'SAMPAI', label: 'Sampai di Tujuan' },
    { key: 'SELESAI', label: 'Selesai' }
  ];

  const steps = order?.layanan === 'ojek' ? ojekSteps : jastipSteps;
  const currentStepIndex = steps.findIndex(s => s.key === order?.status);

  // Status progression by driver
  const handleDriverProgress = async (targetStatus, extra = {}) => {
    setActionLoading(true);
    try {
      const res = await api.progressOrder(order.id, {
        driverId: currentUser.id,
        targetStatus,
        kodeInput: extra.code || codeDigits,
        fotoBukti: extra.fotoBukti || 'https://images.unsplash.com/photo-1554415707-9e49fe08854d?w=400'
      });
      if (res.success) {
        Alert.alert('Status Diperbarui', `Pesanan beralih ke status ${targetStatus}`);
        loadOrderDetail();
        onOrderUpdated && onOrderUpdated();
      }
    } catch (err) {
      Alert.alert('Gagal Memperbarui Status', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Student cancel (only allowed before accepted)
  const handleStudentCancel = async () => {
    Alert.alert(
      'Batalkan Pesanan',
      'Apakah Anda yakin ingin membatalkan pesanan ini? Saldo yang ditahan akan dikembalikan penuh ke dompet Anda.',
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Ya, Batalkan',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              const res = await api.cancelOrder(order.id, {
                userId: currentUser.id,
                alasan: 'Dibatalkan oleh penumpang dari aplikasi'
              });
              if (res.success) {
                Alert.alert('Pesanan Dibatalkan', res.message);
                loadOrderDetail();
                onOrderUpdated && onOrderUpdated();
              }
            } catch (err) {
              Alert.alert('Galat', err.message);
            } finally {
              setActionLoading(false);
            }
          }
        }
      ]
    );
  };

  // Student confirms receipt -> releases funds to driver
  const handleConfirmReceipt = async () => {
    Alert.alert(
      'Konfirmasi Terima',
      'Apakah Anda sudah tiba di tujuan dengan selamat / barang titipan sudah diterima lengkap? Dana akan ditransfer ke saldo driver.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Konfirmasi Terima',
          onPress: async () => {
            setActionLoading(true);
            try {
              const res = await api.confirmReceipt(order.id, { userId: currentUser.id });
              if (res.success) {
                Alert.alert('Terima Kasih!', 'Pesanan telah selesai. Silakan berikan ulasan untuk driver.');
                loadOrderDetail();
                onOrderUpdated && onOrderUpdated();
              }
            } catch (err) {
              Alert.alert('Galat', err.message);
            } finally {
              setActionLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.badgeRow}>
                <View style={[styles.serviceBadge, order?.layanan === 'ojek' ? styles.badgeOjek : styles.badgeJastip]}>
                  <Text style={[styles.serviceBadgeText, { color: order?.layanan === 'ojek' ? '#B45309' : COLORS.accent }]}>
                    {order?.layanan?.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.orderNumber}>{order?.order_number}</Text>
              </View>
              <Text style={styles.headerSubtitle}>
                {order?.layanan === 'ojek' ? `${order?.pickup_nama} ➔ ${order?.destination_nama}` : `${order?.warung_nama} ➔ ${order?.pickup_nama}`}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          {loading || !order ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Memuat rincian pesanan...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              {/* Order Status Banner */}
              <View style={[
                styles.statusBanner,
                order.status === 'SELESAI' && { backgroundColor: '#E8F5E9' },
                order.status === 'BATAL' && { backgroundColor: '#F3F4F6' },
                order.status === 'SENGKETA' && { backgroundColor: '#FFEBEE' }
              ]}>
                <Ionicons
                  name={
                    order.status === 'SELESAI' ? 'checkmark-circle' :
                    order.status === 'BATAL' ? 'close-circle' :
                    order.status === 'SENGKETA' ? 'alert-circle' : 'time'
                  }
                  size={20}
                  color={
                    order.status === 'SELESAI' ? COLORS.success :
                    order.status === 'BATAL' ? COLORS.textMuted :
                    order.status === 'SENGKETA' ? COLORS.danger : COLORS.primary
                  }
                  style={{ marginRight: 8 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.statusBannerTitle}>
                    {order.status === 'MENUNGGU_DRIVER' ? 'Menunggu Konfirmasi Driver' :
                     order.status === 'DITERIMA' ? 'Driver Menuju Titik Jemput' :
                     order.status === 'DI_TITIK_JEMPUT' ? 'Driver Sudah di Titik Jemput' :
                     order.status === 'DALAM_PERJALANAN' ? 'Sedang Dalam Perjalanan' :
                     order.status === 'SUDAH_DIBELI' ? 'Makanan Sudah Dibeli Driver' :
                     order.status === 'DALAM_PENGANTARAN' ? 'Driver Sedang Mengantar Makanan' :
                     order.status === 'SAMPAI' ? 'Driver Telah Sampai di Titik Tujuan' :
                     order.status === 'SELESAI' ? 'Pesanan Selesai' :
                     order.status === 'BATAL' ? 'Pesanan Dibatalkan' : 'Dalam Peninjauan Sengketa'}
                  </Text>
                  <Text style={styles.statusBannerSub}>
                    {order.status === 'MENUNGGU_DRIVER' ? 'Batas respon driver: 2 menit' :
                     order.status === 'SAMPAI' ? 'Silakan periksa dan konfirmasi penerimaan' :
                     'Total Pembayaran Terkunci: Rp' + order.total_harga.toLocaleString('id-ID')}
                  </Text>
                </View>
              </View>

              {/* Live Interactive Gojek Tracking Map */}
              <View style={{ marginBottom: SPACING.md }}>
                <GojekMapView
                  pickup={{
                    lat: order.pickup_lat || -6.8910,
                    lng: order.pickup_lng || 107.6100,
                    nama: order.pickup_nama
                  }}
                  destination={
                    order.destination_point_id
                      ? { lat: order.dest_lat || -6.8920, lng: order.dest_lng || 107.6110, nama: order.destination_nama }
                      : (order.warung_point_id ? { lat: order.warung_lat || -6.8895, lng: order.warung_lng || 107.6085, nama: order.warung_nama } : null)
                  }
                  userLocation={userLocation}
                  status={order.status}
                  height={200}
                />
              </View>

              {/* 4-Digit Unique Security Code for Ojek (DESIGN 3.10, PRD FR-OJK-05) */}
              {order.layanan === 'ojek' && order.kode_unik_4_digit && (
                <View style={styles.codeContainer}>
                  <Text style={styles.codeHeaderLabel}>
                    {isDriver ? 'KODE UNIK PENUMPANG' : 'KODE UNIK NAIK OJEK'}
                  </Text>
                  <Text style={styles.codeDesc}>
                    {isDriver
                      ? 'Tanyakan kode 4 digit ke penumpang saat naik untuk memulai perjalanan'
                      : 'Tunjukkan kode ini ke driver saat Anda naik sepeda motor:'}
                  </Text>
                  <View style={styles.digitsRow}>
                    {order.kode_unik_4_digit.split('').map((digit, idx) => (
                      <View key={idx} style={styles.digitBox}>
                        <Text style={styles.digitText}>{digit}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Jastip Photo Proof Receipt (DESIGN 3.11, PRD FR-JST-04) */}
              {order.layanan === 'jastip' && (
                <View style={styles.proofCard}>
                  <Text style={styles.cardHeaderSmall}>BUKTI PEMBELIAN WARUNG</Text>
                  {order.foto_bukti_beli ? (
                    <Image source={{ uri: order.foto_bukti_beli }} style={styles.receiptImage} />
                  ) : (
                    <View style={styles.noReceiptBox}>
                      <Ionicons name="receipt-outline" size={32} color={COLORS.textMuted} />
                      <Text style={styles.noReceiptText}>
                        {isDriver ? 'Foto struk otomatis dilampirkan saat Anda menandai "Sudah Dibeli"' : 'Struk pembelian akan diunggah oleh driver saat belanja'}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Timeline Stepper (DESIGN 3.7) */}
              <View style={styles.timelineCard}>
                <Text style={styles.cardHeaderSmall}>STATUS PERJALANAN</Text>
                <View style={styles.stepperContainer}>
                  {steps.map((st, idx) => {
                    const isDone = currentStepIndex > idx || order.status === 'SELESAI';
                    const isActive = currentStepIndex === idx && order.status !== 'SELESAI';
                    const isPending = currentStepIndex < idx;

                    return (
                      <View key={st.key} style={styles.stepRow}>
                        <View style={styles.stepIndicatorColumn}>
                          <View style={[
                            styles.stepDot,
                            isDone && styles.stepDotDone,
                            isActive && styles.stepDotActive,
                            isPending && styles.stepDotPending
                          ]}>
                            {isDone ? (
                              <Ionicons name="checkmark" size={12} color="#FFF" />
                            ) : (
                              <View style={[styles.innerDot, isActive && { backgroundColor: COLORS.primary }]} />
                            )}
                          </View>
                          {idx < steps.length - 1 && (
                            <View style={[styles.stepLine, isDone && styles.stepLineDone]} />
                          )}
                        </View>
                        <View style={styles.stepContent}>
                          <Text style={[styles.stepLabel, isActive && styles.stepLabelActive, isDone && styles.stepLabelDone]}>
                            {st.label}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Driver / Customer Information */}
              <View style={styles.personCard}>
                <Image
                  source={{ uri: isDriver ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }}
                  style={styles.avatarImg}
                />
                <View style={styles.personDetails}>
                  <Text style={styles.personRole}>{isDriver ? 'Penumpang' : 'Driver Resmi'}</Text>
                  <Text style={styles.personName}>{isDriver ? order.customer_nama : order.driver_nama}</Text>
                  <Text style={styles.personPhone}>{isDriver ? order.customer_phone_masked : order.driver_phone}</Text>
                  {!isDriver && (
                    <Text style={styles.vehicleText}>{order.driver_kendaraan} • {order.driver_plat}</Text>
                  )}
                </View>
              </View>

              {/* Price Details */}
              <View style={styles.priceCard}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Jarak Tempuh</Text>
                  <Text style={styles.priceValue}>{order.jarak_km} km</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Total Biaya</Text>
                  <Text style={[styles.priceValue, { color: COLORS.primary, fontWeight: '800' }]}>
                    Rp{order.total_harga.toLocaleString('id-ID')}
                  </Text>
                </View>
              </View>

              {/* Driver Action Buttons */}
              {isDriver && (
                <View style={styles.actionSection}>
                  <Text style={styles.actionSectionTitle}>AKSI DRIVER</Text>
                  {order.status === 'DITERIMA' && (
                    <TouchableOpacity
                      style={styles.actionBtnPrimary}
                      onPress={() => handleDriverProgress(order.layanan === 'ojek' ? 'DI_TITIK_JEMPUT' : 'SUDAH_DIBELI')}
                      disabled={actionLoading}
                    >
                      <Text style={styles.actionBtnText}>
                        {order.layanan === 'ojek' ? 'Sudah Tiba di Titik Jemput' : 'Tandai Sudah Dibeli di Warung'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {order.layanan === 'ojek' && order.status === 'DI_TITIK_JEMPUT' && (
                    <View style={styles.codeVerifyBox}>
                      <Text style={styles.codeVerifyTitle}>Masukkan 4 Digit Kode Penumpang:</Text>
                      <TextInput
                        style={styles.codeInputField}
                        keyboardType="number-pad"
                        maxLength={4}
                        placeholder="Contoh: 4821"
                        value={codeDigits}
                        onChangeText={setCodeDigits}
                      />
                      <TouchableOpacity
                        style={styles.actionBtnPrimary}
                        onPress={() => handleDriverProgress('DALAM_PERJALANAN', { code: codeDigits })}
                        disabled={actionLoading || codeDigits.length !== 4}
                      >
                        <Text style={styles.actionBtnText}>Validasi Kode & Mulai Perjalanan</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {order.layanan === 'jastip' && order.status === 'SUDAH_DIBELI' && (
                    <TouchableOpacity
                      style={styles.actionBtnPrimary}
                      onPress={() => handleDriverProgress('DALAM_PENGANTARAN')}
                      disabled={actionLoading}
                    >
                      <Text style={styles.actionBtnText}>Mulai Pengantaran ke Titik Jemput</Text>
                    </TouchableOpacity>
                  )}

                  {((order.layanan === 'ojek' && order.status === 'DALAM_PERJALANAN') ||
                    (order.layanan === 'jastip' && order.status === 'DALAM_PENGANTARAN')) && (
                    <TouchableOpacity
                      style={styles.actionBtnPrimary}
                      onPress={() => handleDriverProgress('SAMPAI')}
                      disabled={actionLoading}
                    >
                      <Text style={styles.actionBtnText}>Tandai Sudah Sampai di Tujuan</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Student Action Buttons */}
              {isCustomer && (
                <View style={styles.actionSection}>
                  {order.status === 'SAMPAI' && (
                    <TouchableOpacity
                      style={[styles.actionBtnPrimary, { backgroundColor: COLORS.success }]}
                      onPress={handleConfirmReceipt}
                      disabled={actionLoading}
                    >
                      <Ionicons name="checkmark-done-circle" size={20} color="#FFF" style={{ marginRight: 6 }} />
                      <Text style={styles.actionBtnText}>Konfirmasi Terima (Selesaikan)</Text>
                    </TouchableOpacity>
                  )}

                  {order.status === 'MENUNGGU_DRIVER' && (
                    <TouchableOpacity
                      style={styles.actionBtnDangerOutline}
                      onPress={handleStudentCancel}
                      disabled={actionLoading}
                    >
                      <Text style={styles.actionBtnDangerText}>Batalkan Pesanan (Kembalikan Saldo)</Text>
                    </TouchableOpacity>
                  )}

                  {['DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN', 'SAMPAI'].includes(order.status) && (
                    <TouchableOpacity
                      style={styles.actionBtnDangerOutline}
                      onPress={() => {
                        onClose();
                        onOpenDispute && onOpenDispute(order);
                      }}
                    >
                      <Ionicons name="warning-outline" size={16} color={COLORS.danger} style={{ marginRight: 6 }} />
                      <Text style={styles.actionBtnDangerText}>Ajukan Sengketa / Masalah</Text>
                    </TouchableOpacity>
                  )}

                  {order.status === 'SELESAI' && !order.review && (
                    <TouchableOpacity
                      style={[styles.actionBtnPrimary, { backgroundColor: '#F59E0B' }]}
                      onPress={() => {
                        onClose();
                        onOpenReview && onOpenReview(order);
                      }}
                    >
                      <Ionicons name="star" size={18} color="#FFF" style={{ marginRight: 6 }} />
                      <Text style={styles.actionBtnText}>Beri Nilai & Ulasan Driver</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Immutable Audit Trail Section (FR-AUD-01, FR-AUD-02) */}
              <View style={styles.auditContainer}>
                <TouchableOpacity
                  style={styles.auditHeaderBtn}
                  onPress={() => setShowAuditLogs(!showAuditLogs)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.auditHeaderText}>Jejak Audit Terlacak (Append-Only)</Text>
                  </View>
                  <Ionicons name={showAuditLogs ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textMuted} />
                </TouchableOpacity>

                {showAuditLogs && (
                  <View style={styles.auditLogsBox}>
                    {order.logs && order.logs.map((log) => (
                      <View key={log.id} style={styles.logItem}>
                        <View style={styles.logHeaderRow}>
                          <Text style={styles.logTransition}>
                            {log.status_asal || 'MULAI'} ➔ {log.status_tujuan}
                          </Text>
                          <Text style={styles.logTime}>{new Date(log.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</Text>
                        </View>
                        <Text style={styles.logActor}>Oleh: {log.pelaku_nama || log.pelaku_role} ({log.pelaku_role})</Text>
                        <Text style={styles.logReason}>{log.alasan}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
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
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  serviceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    marginRight: 8,
  },
  badgeOjek: {
    backgroundColor: COLORS.highlightSoft,
  },
  badgeJastip: {
    backgroundColor: COLORS.accentSoft,
  },
  serviceBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  orderNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  headerSubtitle: {
    fontSize: 13,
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
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    padding: 14,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  statusBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  statusBannerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  codeContainer: {
    backgroundColor: '#FEF3D9',
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#F9B233',
  },
  codeHeaderLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 1,
  },
  codeDesc: {
    fontSize: 12,
    color: COLORS.ink,
    textAlign: 'center',
    marginVertical: 6,
  },
  digitsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  digitBox: {
    width: 48,
    height: 56,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: '#F9B233',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  digitText: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.ink,
  },
  proofCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.lg,
    padding: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeaderSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  receiptImage: {
    width: '100%',
    height: 160,
    borderRadius: RADIUS.md,
  },
  noReceiptBox: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  noReceiptText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  timelineCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  stepperContainer: {
    marginTop: 4,
  },
  stepRow: {
    flexDirection: 'row',
  },
  stepIndicatorColumn: {
    alignItems: 'center',
    width: 24,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    backgroundColor: '#FFF',
  },
  stepDotDone: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  stepDotActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  stepDotPending: {
    borderColor: '#D1D5DB',
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  stepLine: {
    width: 2,
    height: 22,
    backgroundColor: '#E5E7EB',
  },
  stepLineDone: {
    backgroundColor: COLORS.primary,
  },
  stepContent: {
    marginLeft: 12,
    justifyContent: 'flex-start',
    paddingBottom: 12,
  },
  stepLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  stepLabelActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  stepLabelDone: {
    color: COLORS.ink,
    fontWeight: '600',
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  personDetails: {
    marginLeft: 12,
  },
  personRole: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  personName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  personPhone: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  vehicleText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  priceCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: SPACING.md,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  priceLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
  },
  actionSection: {
    marginVertical: SPACING.sm,
  },
  actionSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  actionBtnPrimary: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  actionBtnDangerOutline: {
    borderWidth: 1,
    borderColor: COLORS.danger,
    height: 44,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  actionBtnDangerText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  codeVerifyBox: {
    backgroundColor: '#FEF3D9',
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 8,
  },
  codeVerifyTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 6,
  },
  codeInputField: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F9B233',
    borderRadius: RADIUS.sm,
    height: 42,
    paddingHorizontal: 12,
    fontSize: 16,
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 8,
  },
  auditContainer: {
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  auditHeaderBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  auditHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  auditLogsBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: 6,
  },
  logItem: {
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 6,
  },
  logHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  logTransition: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  logTime: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  logActor: {
    fontSize: 11,
    color: COLORS.primary,
  },
  logReason: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});

