import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function DriverDashboardView({ currentUser, onSelectOrder }) {
  const [profile, setProfile] = useState(null);
  const [incoming, setIncoming] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawModal, setWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankNama, setBankNama] = useState('BCA');
  const [nomorRekening, setNomorRekening] = useState('');
  const [catalogModal, setCatalogModal] = useState(false);
  const [namaItem, setNamaItem] = useState('');
  const [hargaBeli, setHargaBeli] = useState('');
  const [upahJastip, setUpahJastip] = useState('3000');
  const [slotHarian, setSlotHarian] = useState('10');
  const [selectedWarung, setSelectedWarung] = useState(null);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadIncomingOrders, 4000);
    return () => clearInterval(timer);
  }, [currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      const profRes = await api.getUserProfile(currentUser.id);
      if (profRes.success && profRes.driverProfile) {
        setProfile(profRes.driverProfile);
        const [incRes, catRes, ptsRes] = await Promise.all([
          api.getDriverIncoming(profRes.driverProfile.id),
          api.getDriverCatalog(profRes.driverProfile.id),
          api.getPoints({ tipe: 'warung_sumber' })
        ]);
        if (incRes.success) {
          setIncoming(incRes.incoming);
          setActiveOrders(incRes.active);
        }
        if (catRes.success) setCatalog(catRes.items);
        if (ptsRes.success) {
          setPoints(ptsRes.points);
          if (ptsRes.points.length > 0) setSelectedWarung(ptsRes.points[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadIncomingOrders = async () => {
    if (!profile) return;
    try {
      const incRes = await api.getDriverIncoming(profile.id);
      if (incRes.success) {
        setIncoming(incRes.incoming);
        setActiveOrders(incRes.active);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (field, value) => {
    if (!profile) return;
    try {
      const res = await api.toggleDriverServices(profile.id, { [field]: value });
      if (res.success) {
        setProfile(res.driver);
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  const handleRespond = async (orderId, action) => {
    try {
      const res = await api.respondOrder(orderId, {
        action,
        driverId: currentUser.id,
        alasan: action === 'reject' ? 'Ditolak manual oleh driver' : null
      });
      if (res.success) {
        Alert.alert(action === 'accept' ? 'Pesanan Diterima!' : 'Pesanan Ditolak', res.message);
        loadIncomingOrders();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  const handleAddCatalogItem = async () => {
    if (!namaItem || !hargaBeli || !selectedWarung) {
      Alert.alert('Peringatan', 'Lengkapi nama item, harga, dan pilih warung sumber');
      return;
    }
    try {
      const res = await api.addCatalogItem(profile.id, {
        warung_point_id: selectedWarung.id,
        nama_item: namaItem,
        harga_beli: parseFloat(hargaBeli),
        upah_jastip: parseFloat(upahJastip),
        slot_harian: parseInt(slotHarian, 10) || 10
      });
      if (res.success) {
        Alert.alert('Sukses', 'Menu jastip berhasil ditambahkan ke katalog!');
        setCatalogModal(false);
        setNamaItem('');
        setHargaBeli('');
        loadData();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  const handleWithdraw = async () => {
    const nominal = parseFloat(withdrawAmount);
    if (!nominal || nominal < 10000 || !nomorRekening) {
      Alert.alert('Peringatan', 'Nominal minimal Rp10.000 dan isi nomor rekening');
      return;
    }
    try {
      const res = await api.requestWithdrawal({
        driverId: profile.id,
        userId: currentUser.id,
        nominal,
        bankNama,
        nomorRekening,
        namaRekening: currentUser.nama
      });
      if (res.success) {
        Alert.alert('Permintaan Terkirim', res.message);
        setWithdrawModal(false);
        setWithdrawAmount('');
        setNomorRekening('');
        loadData();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Memuat dasbor driver...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centerBox}>
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.danger} />
        <Text style={styles.emptyTitle}>Belum Terdaftar Sebagai Driver</Text>
        <Text style={styles.emptySubtitle}>Ajukan pendaftaran driver dengan KTM & SIM di halaman Akun</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Driver Status Cockpit (FR-DRV-03) */}
      <View style={styles.cockpitCard}>
        <View style={styles.cockpitHeader}>
          <View>
            <Text style={styles.driverTitle}>{currentUser.nama}</Text>
            <Text style={styles.driverSub}>{profile.kendaraan} • {profile.plat_nomor}</Text>
          </View>
          <View style={[styles.statusBadge, profile.status_online ? styles.badgeOnline : styles.badgeOffline]}>
            <View style={[styles.statusDot, { backgroundColor: profile.status_online ? COLORS.success : COLORS.textMuted }]} />
            <Text style={[styles.statusText, { color: profile.status_online ? COLORS.success : COLORS.textMuted }]}>
              {profile.status_online ? 'ONLINE' : 'OFFLINE'}
            </Text>
          </View>
        </View>

        {/* Toggles */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Status Kerja Online</Text>
          <Switch
            value={Boolean(profile.status_online)}
            onValueChange={(val) => handleToggle('status_online', val)}
            trackColor={{ false: '#D1D5DB', true: COLORS.primarySoft }}
            thumbColor={profile.status_online ? COLORS.primary : '#F4F3F4'}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="bicycle" size={16} color={COLORS.highlight} style={{ marginRight: 6 }} />
            <Text style={styles.toggleLabel}>Buka Layanan Ojek</Text>
          </View>
          <Switch
            value={Boolean(profile.ojek_aktif)}
            onValueChange={(val) => handleToggle('ojek_aktif', val)}
            trackColor={{ false: '#D1D5DB', true: COLORS.highlightSoft }}
            thumbColor={profile.ojek_aktif ? COLORS.highlight : '#F4F3F4'}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="bag-handle" size={16} color={COLORS.accent} style={{ marginRight: 6 }} />
            <Text style={styles.toggleLabel}>Buka Layanan Jastip Makanan</Text>
          </View>
          <Switch
            value={Boolean(profile.jastip_aktif)}
            onValueChange={(val) => handleToggle('jastip_aktif', val)}
            trackColor={{ false: '#D1D5DB', true: COLORS.accentSoft }}
            thumbColor={profile.jastip_aktif ? COLORS.accent : '#F4F3F4'}
          />
        </View>
      </View>

      {/* Driver Ratings & Earnings (FR-DISC-02, FR-WDR-01) */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Ionicons name="star" size={18} color="#F59E0B" />
          <Text style={styles.statVal}>{profile.rating_ojek}</Text>
          <Text style={styles.statLabel}>Rating Ojek</Text>
        </View>
        <View style={styles.statBox}>
          <Ionicons name="star" size={18} color="#F59E0B" />
          <Text style={styles.statVal}>{profile.rating_jastip}</Text>
          <Text style={styles.statLabel}>Rating Jastip</Text>
        </View>
        <TouchableOpacity style={styles.statBoxHighlight} onPress={() => setWithdrawModal(true)}>
          <Ionicons name="cash-outline" size={18} color={COLORS.primary} />
          <Text style={[styles.statVal, { color: COLORS.primary }]}>
            Rp{Math.floor(currentUser.saldo || 0).toLocaleString('id-ID')}
          </Text>
          <Text style={styles.statLabelHighlight}>Tarik Saldo</Text>
        </TouchableOpacity>
      </View>

      {/* Incoming Orders Alert (2-Minute Countdown, DESIGN 3.9) */}
      {incoming.length > 0 && (
        <View style={styles.incomingSection}>
          <View style={styles.incomingHeader}>
            <Ionicons name="notifications" size={20} color={COLORS.accent} />
            <Text style={styles.incomingTitle}>Pesanan Baru Masuk ({incoming.length})</Text>
          </View>

          {incoming.map((order) => (
            <View key={order.id} style={styles.incomingCard}>
              <View style={styles.incomingCardTop}>
                <View style={[styles.servicePill, order.layanan === 'ojek' ? styles.pillOjek : styles.pillJastip]}>
                  <Text style={styles.servicePillText}>{order.layanan.toUpperCase()}</Text>
                </View>
                <View style={styles.countdownBadge}>
                  <Ionicons name="timer-outline" size={14} color="#D97706" />
                  <Text style={styles.countdownText}>Respon 2:00</Text>
                </View>
              </View>

              <Text style={styles.incomingRoute}>
                {order.layanan === 'ojek'
                  ? `${order.pickup_nama} ➔ ${order.destination_nama}`
                  : `Beli di: ${order.warung_nama} ➔ Antar ke: ${order.pickup_nama}`}
              </Text>

              <View style={styles.incomingDetailsRow}>
                <Text style={styles.incomingDetail}>Jarak: {order.jarak_km} km</Text>
                <Text style={styles.incomingFare}>Pendapatan: Rp{order.total_harga.toLocaleString('id-ID')}</Text>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.rejectBtn}
                  onPress={() => handleRespond(order.id, 'reject')}
                >
                  <Text style={styles.rejectBtnText}>Tolak</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.acceptBtn}
                  onPress={() => handleRespond(order.id, 'accept')}
                >
                  <Text style={styles.acceptBtnText}>Terima Pesanan</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Active In-Progress Orders */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pesanan Berjalan Anda ({activeOrders.length})</Text>
      </View>

      {activeOrders.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyCardText}>Belum ada pesanan aktif saat ini.</Text>
        </View>
      ) : (
        activeOrders.map((ord) => (
          <TouchableOpacity
            key={ord.id}
            style={styles.activeOrderCard}
            onPress={() => onSelectOrder && onSelectOrder(ord.id)}
          >
            <View style={styles.activeCardHeader}>
              <Text style={styles.activeOrderNumber}>{ord.order_number}</Text>
              <View style={styles.activeStatusBadge}>
                <Text style={styles.activeStatusText}>{ord.status}</Text>
              </View>
            </View>
            <Text style={styles.activeRoute}>
              {ord.layanan === 'ojek' ? `${ord.pickup_nama} ➔ ${ord.destination_nama}` : `${ord.warung_nama} ➔ ${ord.pickup_nama}`}
            </Text>
            <Text style={styles.tapToManage}>Ketuk untuk perbarui status / lihat kode penumpang ➔</Text>
          </TouchableOpacity>
        ))
      )}

      {/* Jastip Catalog Management (FR-DRV-04) */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Katalog Jastip Saya ({catalog.length})</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setCatalogModal(true)}>
          <Ionicons name="add" size={16} color="#FFF" />
          <Text style={styles.addBtnText}>Tambah Menu</Text>
        </TouchableOpacity>
      </View>

      {catalog.map((item) => (
        <View key={item.id} style={styles.catalogCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.catalogName}>{item.nama_item}</Text>
            <Text style={styles.catalogWarung}>{item.warung_nama}</Text>
            <Text style={styles.catalogPrice}>
              Beli: Rp{item.harga_beli.toLocaleString('id-ID')} • Upah: Rp{item.upah_jastip.toLocaleString('id-ID')}
            </Text>
            <Text style={styles.catalogSlot}>
              Slot harian: {item.slot_terpakai} / {item.slot_harian} terpakai
            </Text>
          </View>
          <View style={styles.slotBadge}>
            <Text style={styles.slotBadgeText}>{item.slot_harian - item.slot_terpakai} sisa</Text>
          </View>
        </View>
      ))}

      {/* Withdrawal Modal (FR-WDR-01) */}
      <Modal visible={withdrawModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Tarik Saldo Pendapatan</Text>
              <TouchableOpacity onPress={() => setWithdrawModal(false)}>
                <Ionicons name="close" size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.balanceInfo}>
              Saldo Tersedia: <Text style={{ fontWeight: '700' }}>Rp{Math.floor(currentUser.saldo || 0).toLocaleString('id-ID')}</Text>
            </Text>

            <Text style={styles.inputLabel}>Nominal Penarikan (Rp):</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="number-pad"
              placeholder="Minimal Rp10.000"
              value={withdrawAmount}
              onChangeText={setWithdrawAmount}
            />

            <Text style={styles.inputLabel}>Nama Bank / E-Wallet:</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: BCA / Mandiri / GoPay"
              value={bankNama}
              onChangeText={setBankNama}
            />

            <Text style={styles.inputLabel}>Nomor Rekening / HP:</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="number-pad"
              placeholder="Nomor rekening tujuan"
              value={nomorRekening}
              onChangeText={setNomorRekening}
            />

            <TouchableOpacity style={styles.submitModalBtn} onPress={handleWithdraw}>
              <Text style={styles.submitModalBtnText}>Ajukan Penarikan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Catalog Item Modal (FR-DRV-04) */}
      <Modal visible={catalogModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Tambah Menu Jastip</Text>
              <TouchableOpacity onPress={() => setCatalogModal(false)}>
                <Ionicons name="close" size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Warung Sumber Terdaftar:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {points.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  style={[styles.warungChip, selectedWarung?.id === w.id && styles.warungChipActive]}
                  onPress={() => setSelectedWarung(w)}
                >
                  <Text style={[styles.warungChipText, selectedWarung?.id === w.id && styles.warungChipTextActive]}>
                    {w.nama}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>Nama Makanan / Minuman:</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: Ayam Bakar Madu"
              value={namaItem}
              onChangeText={setNamaItem}
            />

            <Text style={styles.inputLabel}>Harga Beli Asli di Warung (Rp):</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="number-pad"
              placeholder="Contoh: 15000"
              value={hargaBeli}
              onChangeText={setHargaBeli}
            />

            <Text style={styles.inputLabel}>Upah Jastip Anda (Min Rp3.000):</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="number-pad"
              placeholder="Contoh: 3000"
              value={upahJastip}
              onChangeText={setUpahJastip}
            />

            <Text style={styles.inputLabel}>Slot Kapasitas Harian (Porsi):</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="number-pad"
              placeholder="Contoh: 10"
              value={slotHarian}
              onChangeText={setSlotHarian}
            />

            <TouchableOpacity style={styles.submitModalBtn} onPress={handleAddCatalogItem}>
              <Text style={styles.submitModalBtnText}>Simpan ke Katalog Jastip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.textMuted,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  cockpitCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  cockpitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
    paddingBottom: SPACING.sm,
  },
  driverTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  driverSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  badgeOnline: {
    backgroundColor: '#E8F5E9',
  },
  badgeOffline: {
    backgroundColor: '#F3F4F6',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  toggleLabel: {
    fontSize: 13,
    color: COLORS.ink,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  statBoxHighlight: {
    flex: 1.3,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  statVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  statLabelHighlight: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  incomingSection: {
    backgroundColor: '#FEF3D9',
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#F9B233',
  },
  incomingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  incomingTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#92400E',
    marginLeft: 6,
  },
  incomingCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
  },
  incomingCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  servicePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pillOjek: {
    backgroundColor: COLORS.highlightSoft,
  },
  pillJastip: {
    backgroundColor: COLORS.accentSoft,
  },
  servicePillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
    marginLeft: 4,
  },
  incomingRoute: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginVertical: 6,
  },
  incomingDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  incomingDetail: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  incomingFare: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rejectBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  rejectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  acceptBtn: {
    flex: 2,
    backgroundColor: COLORS.primary,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  sectionHeader: {
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 2,
  },
  emptyCard: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  emptyCardText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  activeOrderCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 8,
  },
  activeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activeOrderNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  activeStatusBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeStatusText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  activeRoute: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
    marginTop: 4,
  },
  tapToManage: {
    fontSize: 11,
    color: COLORS.primary,
    marginTop: 6,
    fontWeight: '600',
  },
  catalogCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  catalogName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  catalogWarung: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginVertical: 1,
  },
  catalogPrice: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.accent,
  },
  catalogSlot: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  slotBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  slotBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 37, 74, 0.5)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.sheet,
    padding: SPACING.lg,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  balanceInfo: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  warungChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: '#F3F4F6',
    marginRight: 6,
  },
  warungChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  warungChipText: {
    fontSize: 11,
    color: COLORS.ink,
  },
  warungChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  submitModalBtn: {
    backgroundColor: COLORS.primary,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  submitModalBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

