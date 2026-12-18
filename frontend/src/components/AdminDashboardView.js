import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
  Modal,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function AdminDashboardView({ currentUser }) {
  const [activeTab, setActiveTab] = useState('verif'); // 'verif', 'dispute', 'withdraw', 'zones', 'reports', 'audit'
  const [loading, setLoading] = useState(false);

  // Data states
  const [drivers, setDrivers] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [zones, setZones] = useState([]);
  const [points, setPoints] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Reports data
  const [driverRanking, setDriverRanking] = useState([]);
  const [hourlyTrend, setHourlyTrend] = useState([]);
  const [popularJastip, setPopularJastip] = useState([]);
  const [zoneRecap, setZoneRecap] = useState([]);
  const [revenueService, setRevenueService] = useState([]);
  const [cancellationAnalytics, setCancellationAnalytics] = useState([]);

  // Form states
  const [reasonInput, setReasonInput] = useState('');
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [partialRefundAmount, setPartialRefundAmount] = useState('');
  const [verifFilter, setVerifFilter] = useState('ALL');
  const [selectedDocImg, setSelectedDocImg] = useState(null);
  const [rejectModalDriverId, setRejectModalDriverId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  const loadTabData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'verif') {
        const res = await api.getDriverApplications();
        if (res.success) setDrivers(res.applications);
      } else if (activeTab === 'dispute') {
        const res = await api.getDisputes();
        if (res.success) setDisputes(res.disputes);
      } else if (activeTab === 'withdraw') {
        const res = await api.getWithdrawals();
        if (res.success) setWithdrawals(res.withdrawals);
      } else if (activeTab === 'zones') {
        const [zRes, pRes] = await Promise.all([api.getZones(), api.getPoints()]);
        if (zRes.success) setZones(zRes.zones);
        if (pRes.success) setPoints(pRes.points);
      } else if (activeTab === 'reports') {
        const [drRes, htRes, jstRes, znRes, revRes, canRes] = await Promise.all([
          api.getDriverRankingReport(),
          api.getHourlyTrendReport(),
          api.getPopularJastipReport(),
          api.getZoneRecapReport(),
          api.getRevenueByServiceReport(),
          api.getCancellationAnalyticsReport()
        ]);
        if (drRes.success) setDriverRanking(drRes.report);
        if (htRes.success) setHourlyTrend(htRes.report);
        if (jstRes.success) setPopularJastip(jstRes.report);
        if (znRes.success) setZoneRecap(znRes.report);
        if (revRes.success) setRevenueService(revRes.report);
        if (canRes.success) setCancellationAnalytics(canRes.report);
      } else if (activeTab === 'audit') {
        const res = await api.getAuditLogs();
        if (res.success) setAuditLogs(res.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDriver = async (driverProfileId, status, customReason = null) => {
    try {
      const res = await api.verifyDriver(driverProfileId, {
        status,
        alasan: customReason || (status === 'approved' ? 'Dokumen KTM, SIM C, dan STNK valid' : 'Dokumen tidak memenuhi syarat')
      });
      if (res.success) {
        Alert.alert('Sukses', `Driver berhasil di-${status === 'approved' ? 'ACC / Disetujui' : 'Tolak'}`);
        setRejectModalDriverId(null);
        setRejectReason('');
        loadTabData();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  const handleResolveDispute = async (disputeId, decision) => {
    try {
      const res = await api.resolveDispute(disputeId, {
        adminId: currentUser.id,
        keputusan: decision,
        alasanAdmin: reasonInput || `Keputusan ${decision} oleh Admin Biro Kampus`,
        nominalRefund: decision === 'REFUND_SEBAGIAN' ? parseFloat(partialRefundAmount) : 0
      });
      if (res.success) {
        Alert.alert('Selesai', res.message);
        setSelectedDispute(null);
        setReasonInput('');
        setPartialRefundAmount('');
        loadTabData();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  const handleProcessWithdrawal = async (withdrawId, status) => {
    try {
      const res = await api.processWithdrawal(withdrawId, {
        adminId: currentUser.id,
        status,
        alasanAdmin: status === 'APPROVED' ? 'Transfer dana berhasil' : (reasonInput || 'Data rekening tidak sesuai')
      });
      if (res.success) {
        Alert.alert('Sukses', res.message);
        loadTabData();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Admin Tab Navigation */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
        {[
          { key: 'verif', label: 'Verifikasi Driver', icon: 'shield-checkmark' },
          { key: 'dispute', label: 'Sengketa', icon: 'alert-circle' },
          { key: 'withdraw', label: 'Penarikan', icon: 'cash' },
          { key: 'zones', label: 'Zona & Titik', icon: 'map' },
          { key: 'reports', label: 'Laporan & Tren (6)', icon: 'bar-chart' },
          { key: 'audit', label: 'Jejak Audit', icon: 'list' },
        ].map((t) => {
          const isActive = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Ionicons
                name={t.icon}
                size={14}
                color={isActive ? '#FFF' : COLORS.textMuted}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Memuat data admin...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          {/* TAB 1: VERIFIKASI & ACC DRIVER (Gojek-Style Driver Verification) */}
          {activeTab === 'verif' && (
            <View>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Antrean Verifikasi & ACC Driver Kampus</Text>
                <Text style={styles.sectionSubtitle}>Periksa kelengkapan KTM, SIM C, dan STNK sebelum menyetujui</Text>
              </View>

              {/* Status Filter Tabs */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {[
                  { key: 'ALL', label: `Semua (${drivers.length})` },
                  { key: 'pending', label: `Menunggu ACC (${drivers.filter(d => d.status_verifikasi === 'pending').length})` },
                  { key: 'approved', label: `Disetujui (${drivers.filter(d => d.status_verifikasi === 'approved').length})` },
                  { key: 'rejected', label: `Ditolak (${drivers.filter(d => d.status_verifikasi === 'rejected').length})` },
                ].map(f => (
                  <TouchableOpacity
                    key={f.key}
                    style={[styles.filterChip, verifFilter === f.key && styles.filterChipActive]}
                    onPress={() => setVerifFilter(f.key)}
                  >
                    <Text style={[styles.filterChipText, verifFilter === f.key && styles.filterChipTextActive]}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {drivers.filter(d => verifFilter === 'ALL' || d.status_verifikasi === verifFilter).length === 0 ? (
                <View style={styles.emptyBox}>
                  <Ionicons name="checkmark-done-circle-outline" size={48} color={COLORS.success} />
                  <Text style={styles.emptyText}>Tidak ada antrean driver pada kategori ini.</Text>
                </View>
              ) : (
                drivers
                  .filter(d => verifFilter === 'ALL' || d.status_verifikasi === verifFilter)
                  .map((drv) => (
                    <View key={drv.id} style={styles.applicantCard}>
                      {/* Driver info header */}
                      <View style={styles.applicantHeader}>
                        <Image
                          source={{ uri: drv.foto_url || drv.user_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }}
                          style={styles.applicantAvatar}
                        />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={styles.applicantName}>{drv.nama}</Text>
                            <View style={[
                              styles.statusChip,
                              drv.status_verifikasi === 'approved' && { backgroundColor: '#E8F5E9' },
                              drv.status_verifikasi === 'pending' && { backgroundColor: '#FEF3D9' },
                              drv.status_verifikasi === 'rejected' && { backgroundColor: '#FFEBEE' }
                            ]}>
                              <Text style={[
                                styles.statusChipText,
                                drv.status_verifikasi === 'approved' && { color: COLORS.success },
                                drv.status_verifikasi === 'pending' && { color: '#B45309' },
                                drv.status_verifikasi === 'rejected' && { color: COLORS.danger }
                              ]}>
                                {drv.status_verifikasi?.toUpperCase()}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.cardSub}>NIM: {drv.nim || '-'} • Fakultas: {drv.fakultas || '-'}</Text>
                          <Text style={styles.cardSub}>WhatsApp: {drv.phone || '-'}</Text>
                          <Text style={styles.applicantMotor}>
                            🛵 {drv.kendaraan} • <Text style={{ fontWeight: '800' }}>{drv.plat_nomor}</Text>
                          </Text>
                        </View>
                      </View>

                      {/* Document proofs row */}
                      <View style={styles.docsPreviewContainer}>
                        <Text style={styles.docsHeaderLabel}>BERKAS PERSYARATAN (Ketuk untuk perbesar):</Text>
                        <View style={styles.docsGrid}>
                          <TouchableOpacity
                            style={styles.docThumbItem}
                            onPress={() => setSelectedDocImg(drv.ktm_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600')}
                          >
                            <Image
                              source={{ uri: drv.ktm_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200' }}
                              style={styles.docThumbImg}
                            />
                            <Text style={styles.docThumbLabel}>KTM</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.docThumbItem}
                            onPress={() => setSelectedDocImg(drv.sim_url || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600')}
                          >
                            <Image
                              source={{ uri: drv.sim_url || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=200' }}
                              style={styles.docThumbImg}
                            />
                            <Text style={styles.docThumbLabel}>SIM C</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.docThumbItem}
                            onPress={() => setSelectedDocImg(drv.stnk_url || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600')}
                          >
                            <Image
                              source={{ uri: drv.stnk_url || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=200' }}
                              style={styles.docThumbImg}
                            />
                            <Text style={styles.docThumbLabel}>STNK</Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      {drv.alasan_verifikasi && (
                        <View style={styles.verifReasonBox}>
                          <Text style={styles.verifReasonLabel}>Catatan Admin:</Text>
                          <Text style={styles.verifReasonText}>{drv.alasan_verifikasi}</Text>
                        </View>
                      )}

                      {/* Action buttons (ACC / Tolak) */}
                      {drv.status_verifikasi === 'pending' ? (
                        <View style={styles.verifBtnGroup}>
                          <TouchableOpacity
                            style={styles.rejectOutlineBtn}
                            onPress={() => {
                              setRejectModalDriverId(drv.id);
                              setRejectReason('');
                            }}
                          >
                            <Ionicons name="close-circle-outline" size={16} color={COLORS.danger} style={{ marginRight: 4 }} />
                            <Text style={styles.rejectOutlineBtnText}>Tolak</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.accButtonPrimary}
                            onPress={() => handleVerifyDriver(drv.id, 'approved')}
                          >
                            <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginRight: 6 }} />
                            <Text style={styles.accButtonText}>ACC / Setujui Driver</Text>
                          </TouchableOpacity>
                        </View>
                      ) : drv.status_verifikasi === 'approved' ? (
                        <View style={styles.approvedBanner}>
                          <Ionicons name="shield-checkmark" size={16} color={COLORS.success} style={{ marginRight: 6 }} />
                          <Text style={styles.approvedBannerText}>Driver Aktif & Terverifikasi Resmi</Text>
                        </View>
                      ) : (
                        <View style={styles.rejectedBanner}>
                          <Ionicons name="close-circle" size={16} color={COLORS.danger} style={{ marginRight: 6 }} />
                          <Text style={styles.rejectedBannerText}>Pendaftaran Ditolak</Text>
                        </View>
                      )}
                    </View>
                  ))
              )}

              {/* Document Image Lightbox Modal */}
              <Modal visible={Boolean(selectedDocImg)} transparent animationType="fade">
                <View style={styles.lightboxOverlay}>
                  <View style={styles.lightboxBox}>
                    <View style={styles.lightboxHeader}>
                      <Text style={styles.lightboxTitle}>Pratinjau Dokumen Berkas</Text>
                      <TouchableOpacity onPress={() => setSelectedDocImg(null)}>
                        <Ionicons name="close" size={24} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                    {selectedDocImg && (
                      <Image source={{ uri: selectedDocImg }} style={styles.lightboxImg} resizeMode="contain" />
                    )}
                  </View>
                </View>
              </Modal>

              {/* Reject Reason Modal */}
              <Modal visible={Boolean(rejectModalDriverId)} transparent animationType="slide">
                <View style={styles.lightboxOverlay}>
                  <View style={styles.rejectModalBox}>
                    <Text style={styles.rejectModalTitle}>Alasan Penolakan Pendaftaran</Text>
                    <Text style={styles.rejectModalSub}>Tuliskan alasan penolakan agar driver dapat memperbaiki dokumen:</Text>
                    <TextInput
                      style={styles.rejectInput}
                      placeholder="Contoh: Foto SIM buram / masa berlaku habis"
                      value={rejectReason}
                      onChangeText={setRejectReason}
                      multiline
                    />
                    <View style={styles.rejectModalBtnRow}>
                      <TouchableOpacity
                        style={styles.modalCancelBtn}
                        onPress={() => setRejectModalDriverId(null)}
                      >
                        <Text style={styles.modalCancelBtnText}>Batal</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.modalConfirmRejectBtn}
                        onPress={() => handleVerifyDriver(rejectModalDriverId, 'rejected', rejectReason || 'Dokumen belum lengkap / buram')}
                      >
                        <Text style={styles.modalConfirmRejectBtnText}>Kirim Penolakan</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>
            </View>
          )}

          {/* TAB 2: SENGKETA (FR-DSP-02) */}
          {activeTab === 'dispute' && (
            <View>
              <Text style={styles.sectionTitle}>Penyelesaian Sengketa Pesanan</Text>
              {disputes.length === 0 ? (
                <Text style={styles.emptyText}>Tidak ada pesanan bersengketa saat ini.</Text>
              ) : (
                disputes.map((dsp) => (
                  <View key={dsp.id} style={styles.card}>
                    <View style={styles.cardRow}>
                      <View>
                        <Text style={styles.cardTitle}>Pesanan #{dsp.order_number}</Text>
                        <Text style={styles.cardSub}>Pelapor: {dsp.pelapor_nama} ({dsp.pelapor_phone})</Text>
                        <Text style={styles.cardSub}>Driver: {dsp.driver_nama} ({dsp.driver_phone})</Text>
                        <Text style={styles.cardSub}>Total: Rp{dsp.total_harga?.toLocaleString('id-ID')}</Text>
                      </View>
                      <View style={styles.disputeBadge}>
                        <Text style={styles.disputeBadgeText}>{dsp.status}</Text>
                      </View>
                    </View>

                    <View style={styles.reasonBox}>
                      <Text style={styles.reasonLabel}>Alasan Keberatan:</Text>
                      <Text style={styles.reasonText}>"{dsp.alasan}"</Text>
                    </View>

                    {dsp.status === 'MENUNGGU_KEPUTUSAN' && (
                      <View style={styles.disputeActions}>
                        <TextInput
                          style={styles.inputMini}
                          placeholder="Alasan putusan admin..."
                          value={reasonInput}
                          onChangeText={setReasonInput}
                        />
                        <View style={styles.disputeBtnGroup}>
                          <TouchableOpacity
                            style={[styles.dspBtn, { backgroundColor: COLORS.success }]}
                            onPress={() => handleResolveDispute(dsp.id, 'REFUND_PENUH')}
                          >
                            <Text style={styles.dspBtnText}>Refund Penuh</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.dspBtn, { backgroundColor: '#F59E0B' }]}
                            onPress={() => handleResolveDispute(dsp.id, 'REFUND_SEBAGIAN')}
                          >
                            <Text style={styles.dspBtnText}>Refund 50%</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.dspBtn, { backgroundColor: COLORS.primary }]}
                            onPress={() => handleResolveDispute(dsp.id, 'DITERUSKAN')}
                          >
                            <Text style={styles.dspBtnText}>Teruskan ke Driver</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          )}

          {/* TAB 3: PENARIKAN (FR-WDR-02) */}
          {activeTab === 'withdraw' && (
            <View>
              <Text style={styles.sectionTitle}>Persetujuan Penarikan Saldo Driver</Text>
              {withdrawals.length === 0 ? (
                <Text style={styles.emptyText}>Belum ada permintaan penarikan dana.</Text>
              ) : (
                withdrawals.map((w) => (
                  <View key={w.id} style={styles.card}>
                    <View style={styles.cardRow}>
                      <View>
                        <Text style={styles.cardTitle}>{w.driver_nama}</Text>
                        <Text style={styles.cardSub}>{w.bank_nama} • {w.nomor_rekening} ({w.nama_rekening})</Text>
                        <Text style={styles.nominalWithdraw}>Rp{w.nominal?.toLocaleString('id-ID')}</Text>
                      </View>
                      <View style={[styles.statusChip, w.status === 'APPROVED' ? { backgroundColor: '#E8F5E9' } : { backgroundColor: '#FEF3D9' }]}>
                        <Text style={[styles.statusChipText, w.status === 'APPROVED' ? { color: COLORS.success } : { color: '#B45309' }]}>
                          {w.status}
                        </Text>
                      </View>
                    </View>

                    {w.status === 'PENDING' && (
                      <View style={styles.btnRow}>
                        <TouchableOpacity
                          style={styles.actionBtnReject}
                          onPress={() => handleProcessWithdrawal(w.id, 'REJECTED')}
                        >
                          <Text style={styles.actionBtnRejectText}>Tolak</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionBtnApprove}
                          onPress={() => handleProcessWithdrawal(w.id, 'APPROVED')}
                        >
                          <Text style={styles.actionBtnApproveText}>Setujui & Transfer</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          )}

          {/* TAB 4: ZONA & TITIK */}
          {activeTab === 'zones' && (
            <View>
              <Text style={styles.sectionTitle}>Zona Kampus Terdaftar (3)</Text>
              {zones.map((z) => (
                <View key={z.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{z.nama} ({z.kode})</Text>
                  <Text style={styles.cardSub}>{z.deskripsi}</Text>
                  <Text style={styles.cardSub}>
                    Tarif Dasar: Rp{z.tarif_dasar?.toLocaleString('id-ID')} • Tarif/km: Rp{z.tarif_per_km?.toLocaleString('id-ID')}
                  </Text>
                  <Text style={styles.cardSub}>Jarak Maks: {z.jarak_maks_km} km</Text>
                </View>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Titik Kampus & Warung ({points.length})</Text>
              {points.map((p) => (
                <View key={p.id} style={styles.pointRow}>
                  <Ionicons
                    name={p.tipe === 'warung_sumber' ? 'restaurant' : 'location'}
                    size={16}
                    color={p.tipe === 'warung_sumber' ? COLORS.accent : COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pointName}>{p.nama}</Text>
                    <Text style={styles.pointSub}>{p.tipe === 'warung_sumber' ? 'Warung Sumber Makanan' : 'Titik Jemput/Antar'} • {p.deskripsi}</Text>
                  </View>
                  <Text style={styles.zoneTag}>{p.zone_nama}</Text>
                </View>
              ))}
            </View>
          )}

          {/* TAB 5: LAPORAN & TREN (PRD Section 10) */}
          {activeTab === 'reports' && (
            <View>
              <Text style={styles.sectionTitle}>1. Peringkat Driver Tercepat & Terbaik</Text>
              {driverRanking.map((dr, idx) => (
                <View key={dr.driver_id} style={styles.card}>
                  <View style={styles.cardRow}>
                    <Text style={styles.rankNum}>#{idx + 1}</Text>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.cardTitle}>{dr.nama}</Text>
                      <Text style={styles.cardSub}>Selesai: {dr.total_selesai} order • Rating Ojek: {dr.rating_ojek} • Jastip: {dr.rating_jastip}</Text>
                      <Text style={styles.cardSub}>Rata-rata durasi: {dr.avg_durasi_menit || '12'} menit</Text>
                    </View>
                  </View>
                </View>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>2. Tren Pesanan Ojek & Jastip per Jam</Text>
              <View style={styles.card}>
                {hourlyTrend.map((h, i) => (
                  <View key={i} style={styles.trendRow}>
                    <Text style={styles.trendHour}>Pukul {h.jam}:00</Text>
                    <Text style={styles.trendService}>{h.layanan?.toUpperCase()}</Text>
                    <Text style={styles.trendCount}>{h.total_pesanan} pesanan</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>3. Rekap Item Jastip Paling Populer</Text>
              {popularJastip.map((it, idx) => (
                <View key={idx} style={styles.card}>
                  <Text style={styles.cardTitle}>{it.nama_item}</Text>
                  <Text style={styles.cardSub}>Warung: {it.warung_nama}</Text>
                  <Text style={styles.cardSub}>Total Terjual: {it.total_terjual} porsi • Total Upah Jastip: Rp{it.total_upah?.toLocaleString('id-ID')}</Text>
                </View>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>4. Rekap Permintaan per Zona</Text>
              {zoneRecap.map((z) => (
                <View key={z.zone_id} style={styles.card}>
                  <Text style={styles.cardTitle}>{z.zone_nama}</Text>
                  <Text style={styles.cardSub}>Total: {z.total_pesanan} pesanan (Ojek: {z.pesanan_ojek}, Jastip: {z.pesanan_jastip})</Text>
                  <Text style={styles.cardSub}>Volume Omzet: Rp{z.total_omzet?.toLocaleString('id-ID')}</Text>
                </View>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>5. Pendapatan Berdasarkan Layanan</Text>
              {revenueService.map((r, i) => (
                <View key={i} style={styles.card}>
                  <Text style={styles.cardTitle}>Layanan: {r.layanan?.toUpperCase()}</Text>
                  <Text style={styles.cardSub}>Total Transaksi Selesai: {r.total_transaksi}</Text>
                  <Text style={styles.cardSub}>Pendapatan Bersih Driver: Rp{r.total_pendapatan_driver?.toLocaleString('id-ID')}</Text>
                </View>
              ))}

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>6. Analitik Pembatalan</Text>
              {cancellationAnalytics.map((c) => (
                <View key={c.id} style={styles.card}>
                  <Text style={styles.cardTitle}>Pesanan #{c.order_number} ({c.layanan?.toUpperCase()})</Text>
                  <Text style={styles.cardSub}>Dibatalkan oleh: {c.pembatal_role} ({c.customer_nama})</Text>
                  <Text style={styles.cardSub}>Alasan: "{c.alasan_pembatalan}"</Text>
                </View>
              ))}
            </View>
          )}

          {/* TAB 6: JEJAK AUDIT (FR-AUD-01, FR-AUD-02) */}
          {activeTab === 'audit' && (
            <View>
              <Text style={styles.sectionTitle}>Jejak Audit Append-Only (Tidak Dapat Diedit/Dihapus)</Text>
              {auditLogs.map((log) => (
                <View key={log.id} style={styles.auditRow}>
                  <View style={styles.auditHeader}>
                    <Text style={styles.auditOrder}>Pesanan #{log.order_number} ({log.layanan?.toUpperCase()})</Text>
                    <Text style={styles.auditTime}>{new Date(log.created_at).toLocaleTimeString('id-ID')}</Text>
                  </View>
                  <Text style={styles.auditStatus}>{log.status_asal || 'START'} ➔ {log.status_tujuan}</Text>
                  <Text style={styles.auditActor}>Pelaku: {log.pelaku_nama || log.pelaku_role} ({log.pelaku_role})</Text>
                  <Text style={styles.auditReason}>{log.alasan}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  centerBox: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.textMuted,
  },
  tabScroll: {
    marginBottom: SPACING.md,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginVertical: 10,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  cardSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  nominalWithdraw: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  actionBtnReject: {
    borderWidth: 1,
    borderColor: COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    marginRight: 8,
  },
  actionBtnRejectText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
  },
  actionBtnApprove: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  actionBtnApproveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
  },
  disputeBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  disputeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.danger,
  },
  reasonBox: {
    backgroundColor: '#F9FAFB',
    padding: 8,
    borderRadius: RADIUS.sm,
    marginVertical: 6,
  },
  reasonLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  reasonText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  disputeActions: {
    marginTop: 6,
  },
  inputMini: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 12,
    marginBottom: 6,
  },
  disputeBtnGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dspBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  dspBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: RADIUS.sm,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pointName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  pointSub: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  zoneTag: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primary,
  },
  rankNum: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
  },
  trendHour: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  trendService: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  trendCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  auditRow: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  auditOrder: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  auditTime: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  auditStatus: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  auditActor: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  auditReason: {
    fontSize: 11,
    color: COLORS.ink,
    marginTop: 2,
  },
  sectionTitleRow: {
    marginBottom: SPACING.xs,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F3F4F6',
    marginRight: 6,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  applicantCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  applicantAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  applicantName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  applicantMotor: {
    fontSize: 12,
    color: COLORS.primaryDark,
    marginTop: 4,
    fontWeight: '600',
  },
  docsPreviewContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
  },
  docsHeaderLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  docsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  docThumbItem: {
    width: '31%',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: RADIUS.sm,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  docThumbImg: {
    width: '100%',
    height: 60,
    borderRadius: 4,
  },
  docThumbLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 4,
  },
  verifReasonBox: {
    backgroundColor: '#FFFBEB',
    padding: 8,
    borderRadius: RADIUS.sm,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  verifReasonLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
  },
  verifReasonText: {
    fontSize: 11,
    color: '#78350F',
    marginTop: 1,
  },
  verifBtnGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
  },
  rejectOutlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.danger,
    height: 40,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  rejectOutlineBtnText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  accButtonPrimary: {
    flex: 2,
    backgroundColor: COLORS.success,
    height: 40,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  approvedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 8,
    borderRadius: RADIUS.sm,
    marginTop: 10,
  },
  approvedBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  rejectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 8,
    borderRadius: RADIUS.sm,
    marginTop: 10,
  },
  rejectedBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
  },
  lightboxOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  lightboxBox: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#1E293B',
    borderRadius: RADIUS.lg,
    padding: 12,
  },
  lightboxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  lightboxTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  lightboxImg: {
    width: '100%',
    height: 300,
    borderRadius: RADIUS.sm,
  },
  rejectModalBox: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: 16,
  },
  rejectModalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  rejectModalSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginVertical: 6,
  },
  rejectInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 10,
    fontSize: 12,
    height: 70,
    textAlignVertical: 'top',
    marginVertical: 10,
  },
  rejectModalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    marginRight: 8,
  },
  modalCancelBtnText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  modalConfirmRejectBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  modalConfirmRejectBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

