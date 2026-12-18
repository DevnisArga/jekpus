import React, { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import AuthScreen from './src/screens/AuthScreen';
import {
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from './src/constants/theme';
import { api, setAuthToken } from './src/services/api';
import { getAuthToken, removeAuthToken, saveUserCache, getUserCache } from './src/services/authStorage';

// Components & Modals
import BookingOjekModal from './src/components/BookingOjekModal';
import BookingJastipModal from './src/components/BookingJastipModal';
import OrderTrackingModal from './src/components/OrderTrackingModal';
import DisputeModal from './src/components/DisputeModal';
import ReviewModal from './src/components/ReviewModal';
import DriverDashboardView from './src/components/DriverDashboardView';
import AdminDashboardView from './src/components/AdminDashboardView';
import GojekMapView from './src/components/GojekMapView';
import DriverRegistrationModal from './src/components/DriverRegistrationModal';
import AIChatModal from './src/components/AIChatModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('beranda');
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState(null);

  // 🔵 Lokasi GPS HP user (real-time)
  const [userLocation, setUserLocation] = useState(null);

  // Data yang boleh dilihat pengunjung tanpa login
  const [drivers, setDrivers] = useState([]);
  const [popularJastip, setPopularJastip] = useState([]);
  const [myOrders, setMyOrders] = useState([]);

  // Modal dan detail pesanan
  const [ojekModalVisible, setOjekModalVisible] = useState(false);
  const [jastipModalVisible, setJastipModalVisible] = useState(false);
  const [selectedJastipItem, setSelectedJastipItem] = useState(null);
  const [trackingModalVisible, setTrackingModalVisible] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [disputeTargetOrder, setDisputeTargetOrder] = useState(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [driverRegModalVisible, setDriverRegModalVisible] = useState(false);
  const [aiChatVisible, setAiChatVisible] = useState(false);
  const [reviewTargetOrder, setReviewTargetOrder] = useState(null);
  const [orderFilter, setOrderFilter] = useState('ALL');

  useEffect(() => {
    checkInitialSession();
    requestUserLocation();
  }, []);

  // ── Minta izin lokasi & ambil koordinat GPS HP ──────────────────────────
  const requestUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Izin lokasi ditolak, menggunakan koordinat default.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserLocation({
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
      });
      console.log('📍 Lokasi user:', loc.coords.latitude, loc.coords.longitude);

      // Update posisi setiap 30 detik
      Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 30000, distanceInterval: 50 },
        (newLoc) => {
          setUserLocation({
            lat: newLoc.coords.latitude,
            lng: newLoc.coords.longitude,
          });
        }
      );
    } catch (err) {
      console.log('Gagal ambil lokasi:', err.message);
    }
  };

  const checkInitialSession = async () => {
    setIsCheckingSession(true);
    setSessionError(null);
    try {
      const token = await getAuthToken();

      if (!token) {
        setIsCheckingSession(false);
        loadPublicData();
        return;
      }

      setAuthToken(token);

      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setCurrentUser(res.user);
          await saveUserCache(res.user);

          // Masuk otomatis ke dashboard sesuai role pengguna
          if (res.user.role === 'admin' || res.user.role === 'driver') {
            setActiveTab('dashboard');
          } else {
            setActiveTab('beranda');
          }
        } else {
          // Token tidak valid di backend
          await removeAuthToken();
          setAuthToken(null);
          setCurrentUser(null);
          setActiveTab('beranda');
        }
      } catch (apiErr) {
        if (apiErr.status === 401) {
          console.log('Sesi kedaluwarsa atau token tidak valid.');
          await removeAuthToken();
          setAuthToken(null);
          setCurrentUser(null);
          setActiveTab('beranda');
        } else {
          console.warn('Gagal memverifikasi token ke server (koneksi terputus):', apiErr.message);
          // Jangan menghapus token saat server tidak terjangkau (FR Offline Handling)
          const cachedUser = await getUserCache();
          if (cachedUser) {
            setCurrentUser(cachedUser);
            if (cachedUser.role === 'admin' || cachedUser.role === 'driver') {
              setActiveTab('dashboard');
            } else {
              setActiveTab('beranda');
            }
          }
          setSessionError('Koneksi ke server belum stabil. Bekerja dalam mode offline.');
        }
      }
    } catch (err) {
      console.error('Kesalahan saat memeriksa sesi login:', err);
    } finally {
      setIsCheckingSession(false);
      loadPublicData();
    }
  };

  useEffect(() => {
    if (currentUser?.id) loadUserData();
  }, [currentUser?.id]);

  const loadPublicData = async () => {
    try {
      const res = await api.getDrivers();
      if (res.success) {
        setDrivers(res.drivers || []);
        const allItems = [];
        for (const driver of (res.drivers || [])) {
          try {
            const detail = await api.getDriverDetail(driver.id);
            if (detail.success && detail.catalog) allItems.push(...detail.catalog);
          } catch (error) {
            console.log('Gagal memuat menu driver:', error.message);
          }
        }
        setPopularJastip(allItems.slice(0, 12));
      }
    } catch (err) {
      console.log('Data beranda belum dapat dimuat:', err.message);
    }
  };

  const loadUserData = async () => {
    if (!currentUser?.id) return;
    try {
      const [ordersRes, profileRes] = await Promise.all([
        api.getOrders({ userId: currentUser.role === 'mahasiswa' ? currentUser.id : undefined }),
        api.getUserProfile(currentUser.id)
      ]);
      if (ordersRes.success) setMyOrders(ordersRes.orders || []);
      if (profileRes.success && profileRes.user) {
        setCurrentUser(prev => ({ ...prev, ...profileRes.user }));
      }
      await loadPublicData();
    } catch (err) {
      console.log('Gagal memuat data akun:', err.message);
    }
  };

  const requireLogin = (bookingType, item = null) => {
    if (!currentUser) {
      setPendingBooking({ type: bookingType, item });
      setShowAuthScreen(true);
      return;
    }
    if (bookingType === 'ojek') setOjekModalVisible(true);
    if (bookingType === 'jastip') {
      setSelectedJastipItem(item || popularJastip[0] || null);
      setJastipModalVisible(true);
    }
  };

  const handleAuthenticated = (user, token) => {
    setCurrentUser(user);
    if (token) {
      setAuthToken(token);
    }
    saveUserCache(user);
    setShowAuthScreen(false);

    // Otomatis buka dashboard sesuai role
    if (user.role === 'admin' || user.role === 'driver') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('beranda');
    }

    if (pendingBooking?.type === 'ojek') setOjekModalVisible(true);
    if (pendingBooking?.type === 'jastip') {
      setSelectedJastipItem(pendingBooking.item || popularJastip[0] || null);
      setJastipModalVisible(true);
    }
    setPendingBooking(null);
  };

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi Logout',
      'Apakah kamu yakin ingin keluar dari akun?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeAuthToken();
              setAuthToken(null);
              api.logout().catch(() => {});
            } catch (e) {
              console.error('Error saat menghapus token logout:', e);
            }
            setCurrentUser(null);
            setMyOrders([]);
            setPendingBooking(null);
            setActiveTab('beranda');
            setOjekModalVisible(false);
            setJastipModalVisible(false);
            setTrackingModalVisible(false);
            setDisputeModalVisible(false);
            setReviewModalVisible(false);
            setSelectedOrderId(null);
            setSelectedJastipItem(null);
            setShowAuthScreen(false);
          }
        }
      ]
    );
  };

  const filteredOrders = myOrders.filter(o => {
    if (orderFilter === 'ACTIVE') {
      return ['MENUNGGU_DRIVER', 'DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN', 'SAMPAI'].includes(o.status);
    }
    if (orderFilter === 'DONE') return o.status === 'SELESAI';
    if (orderFilter === 'CANCEL') return ['BATAL', 'SENGKETA'].includes(o.status);
    return true;
  });

  // Tampilkan loading screen sementara saat pertama kali membuka aplikasi
  // untuk mencegah tampilan berkedip sebelum pengecekan sesi selesai
  if (isCheckingSession) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
        <View style={styles.brandIconBox}>
          <Ionicons name="bicycle" size={42} color={COLORS.highlight} />
          <View style={styles.brandJastipBadge}>
            <Ionicons name="bag-handle" size={16} color={COLORS.accent} />
          </View>
        </View>
        <Text style={styles.brandTitle}>
          Pus<Text style={{ color: COLORS.accent }}>Jek</Text>
        </Text>
        <Text style={styles.brandTagline}>Ojek & Jastip Mahasiswa</Text>
        <View style={{ marginTop: 24, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingScreenText}>Memeriksa sesi login...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showAuthScreen) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        onBack={() => setShowAuthScreen(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      {/* OFFLINE NOTICE (FR-OFFLINE) */}
      {sessionError && (
        <View style={styles.offlineBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="cloud-offline-outline" size={16} color="#92400E" />
            <Text style={styles.offlineBannerText}>{sessionError}</Text>
          </View>
          <TouchableOpacity onPress={checkInitialSession} style={styles.offlineRetryBtn}>
            <Text style={styles.offlineRetryText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ===================== VIEW ROLE: ADMIN ===================== */}
      {currentUser && currentUser.role === 'admin' ? (
        <View style={{ flex: 1 }}>
          <View style={styles.accountTopBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image
                source={{ uri: currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }}
                style={styles.avatar}
              />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.greetingText}>{currentUser.nama}</Text>
                <Text style={styles.campusTag}>Dashboard Admin • PusJek</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color="#DC2626" />
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
          <AdminDashboardView currentUser={currentUser} />
        </View>
      ) : currentUser && currentUser.role === 'driver' ? (
        /* ===================== VIEW ROLE: DRIVER ===================== */
        <View style={{ flex: 1 }}>
          <View style={styles.accountTopBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image
                source={{ uri: currentUser.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }}
                style={styles.avatar}
              />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.greetingText}>{currentUser.nama}</Text>
                <Text style={styles.campusTag}>Dashboard Driver • PusJek</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color="#DC2626" />
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
          <DriverDashboardView
            currentUser={currentUser}
            onSelectOrder={(ordId) => {
              setSelectedOrderId(ordId);
              setTrackingModalVisible(true);
            }}
          />
        </View>
      ) : (
        /* ===================== VIEW ROLE: PENGUNJUNG & MAHASISWA ===================== */
        <View style={{ flex: 1 }}>
          {/* HEADER BERANDA: pengunjung dapat melihat layanan tanpa login */}
          <View style={styles.mainHeader}>
            {currentUser ? (
              <View style={styles.headerProfileRow}>
                <Image
                  source={{ uri: currentUser.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150' }}
                  style={styles.avatar}
                />
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.greetingText}>Halo, {(currentUser.nama || 'Pengguna').split(' ')[0]}! 👋</Text>
                  <Text style={styles.campusTag}>PusJek • Mahasiswa</Text>
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.greetingText}>PusJek 👋</Text>
                <Text style={styles.campusTag}>Ojek & Jastip Mahasiswa</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.headerLoginButton}
              onPress={() => currentUser ? setActiveTab('akun') : setShowAuthScreen(true)}
            >
              <Ionicons name={currentUser ? 'person-circle-outline' : 'log-in-outline'} size={22} color={COLORS.primary} />
              <Text style={styles.headerLoginText}>{currentUser ? 'Akun' : 'Login'}</Text>
            </TouchableOpacity>
          </View>

          {/* BODY CONTENT BY TAB UNTUK MAHASISWA & PENGUNJUNG */}
          <View style={{ flex: 1 }}>
            {/* ===================== TAB 1: BERANDA ===================== */}
            {activeTab === 'beranda' && (
              <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* DUAL SERVICE TILES: OJEK & JASTIP (DESIGN 3.3, PRD 1.0) */}
                <View style={styles.sectionTitleRow}>
                  <Text style={styles.sectionMainTitle}>Layanan Kampus</Text>
                  <Text style={styles.sectionSubtitle}>Dua layanan resmi sesama mahasiswa</Text>
                </View>

                <View style={styles.serviceTilesGrid}>
                  {/* Ojek Tile (Yellow Accent) */}
                  <TouchableOpacity
                    style={styles.serviceTile}
                    onPress={() => requireLogin('ojek')}
                  >
                    <View style={styles.serviceIconTileOjek}>
                      <Ionicons name="bicycle" size={32} color={COLORS.highlight} />
                    </View>
                    <Text style={styles.serviceTitle}>Ojek Mahasiswa</Text>
                    <Text style={styles.serviceDesc}>Antar jemput cepat kelas & asrama</Text>
                    <View style={styles.serviceFooterPill}>
                      <Text style={styles.servicePillTextOjek}>Tarif Mulai Rp5.000</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Jastip Tile (Orange Accent) */}
                  <TouchableOpacity
                    style={styles.serviceTile}
                    onPress={() => requireLogin('jastip', popularJastip[0] || null)}
                  >
                    <View style={styles.serviceIconTileJastip}>
                      <Ionicons name="bag-handle" size={32} color={COLORS.accent} />
                    </View>
                    <Text style={styles.serviceTitle}>Jastip Makanan</Text>
                    <Text style={styles.serviceDesc}>Titip beli kantin & warung sekitar</Text>
                    <View style={styles.serviceFooterPillOrange}>
                      <Text style={styles.servicePillTextJastip}>Upah Rp3.000/porsi</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* PROMO / INFO BANNER (DESIGN 3.13) */}
                <View style={styles.promoBanner}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.promoBadge}>
                      <Text style={styles.promoBadgeText}>PROGRAM KAMPUS AMAN</Text>
                    </View>
                    <Text style={styles.promoTitle}>Harga Terkunci & Keamanan Kode 4-Digit</Text>
                    <Text style={styles.promoSub}>
                      Semua driver adalah mahasiswa terverifikasi KTM & SIM. Uang baru cair setelah Anda konfirmasi terima.
                    </Text>
                  </View>
                  <Ionicons name="shield-checkmark" size={48} color={COLORS.primary} style={{ opacity: 0.8 }} />
                </View>

                {/* PETA RADAR GOJEK: DRIVER SEKITAR KAMPUS */}
                <View style={{ marginVertical: SPACING.sm }}>
                  <View style={styles.sectionHeaderFlex}>
                    <Text style={styles.sectionMainTitle}>Peta Radar Driver Kampus</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="radio" size={14} color={COLORS.success} style={{ marginRight: 4 }} />
                      <Text style={styles.badgeOnlineCount}>{drivers.length} Driver Aktif</Text>
                    </View>
                  </View>
                  <GojekMapView
                    nearbyDrivers={drivers.map((d, idx) => ({
                      // Scatter driver pins di sekitar lokasi user (atau default kampus)
                      lat: (userLocation ? userLocation.lat : -5.3971) + (idx % 2 === 0 ? 0.001 : -0.001) * (idx + 1),
                      lng: (userLocation ? userLocation.lng : 105.2668) + (idx % 3 === 0 ? 0.0015 : -0.0012) * (idx + 1),
                      nama: d.nama
                    }))}
                    userLocation={userLocation}
                    height={180}
                  />
                </View>

                {/* DRIVER POPULER (DESIGN 3.4) */}
                <View style={styles.sectionHeaderFlex}>
                  <Text style={styles.sectionMainTitle}>Driver Populer Hari Ini</Text>
                  <Text style={styles.badgeOnlineCount}>{drivers.length} Driver Online</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {drivers.map(drv => (
                    <View key={drv.id} style={styles.driverCardHome}>
                      <View style={styles.driverAvatarRow}>
                        <Image source={{ uri: drv.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }} style={styles.driverAvatar} />
                        <View style={{ marginLeft: 8 }}>
                          <Text style={styles.driverCardName}>{drv.nama}</Text>
                          <Text style={styles.driverCardMotor}>{drv.kendaraan}</Text>
                        </View>
                      </View>

                      <View style={styles.driverRatingBadges}>
                        <View style={styles.rateChip}>
                          <Ionicons name="star" size={12} color="#F59E0B" />
                          <Text style={styles.rateChipText}>Ojek {drv.rating_ojek}</Text>
                        </View>
                        <View style={styles.rateChip}>
                          <Ionicons name="star" size={12} color="#F59E0B" />
                          <Text style={styles.rateChipText}>Jastip {drv.rating_jastip}</Text>
                        </View>
                      </View>

                      <View style={styles.driverCapacityRow}>
                        <Text style={styles.capacityText}>Kapasitas:</Text>
                        <Text style={[styles.capacityStatus, { color: drv.kapasitas_badge === 'Tersedia' ? COLORS.success : '#B45309' }]}>
                          {drv.kapasitas_badge}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.orderDriverBtn}
                        onPress={() => requireLogin('ojek')}
                      >
                        <Text style={styles.orderDriverBtnText}>Pesan Sekarang</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>

                {/* JASTIP FAVORIT (DESIGN 3.5) */}
                <View style={[styles.sectionHeaderFlex, { marginTop: SPACING.md }]}>
                  <Text style={styles.sectionMainTitle}>Jastip Menu Paling Diminati</Text>
                </View>

                <View style={styles.jastipGrid}>
                  {popularJastip.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.jastipCardItem}
                      onPress={() => requireLogin('jastip', item)}
                    >
                      <Image source={{ uri: item.foto_url }} style={styles.jastipImg} />
                      <View style={styles.jastipCardContent}>
                        <Text style={styles.jastipItemName} numberOfLines={1}>{item.nama_item}</Text>
                        <Text style={styles.jastipItemWarung}>{item.warung_nama}</Text>
                        <View style={styles.jastipPriceRow}>
                          <Text style={styles.jastipPrice}>Rp{item.harga_beli.toLocaleString('id-ID')}</Text>
                          <Text style={styles.jastipFee}>+Upah Rp{item.upah_jastip.toLocaleString('id-ID')}</Text>
                        </View>
                        <View style={styles.jastipFooterRow}>
                          <Text style={styles.jastipSlotText}>{item.slot_harian - item.slot_terpakai} slot</Text>
                          <View style={styles.titipBtnMini}>
                            <Text style={styles.titipBtnMiniText}>Titip</Text>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            )}

            {/* ===================== TAB 2: PESANAN ===================== */}
            {currentUser && activeTab === 'pesanan' && (
              <View style={styles.ordersContainer}>
                {/* Filter Chips */}
                <View style={styles.filterRow}>
                  {[
                    { key: 'ALL', label: 'Semua' },
                    { key: 'ACTIVE', label: 'Sedang Berjalan' },
                    { key: 'DONE', label: 'Selesai' },
                    { key: 'CANCEL', label: 'Batal / Sengketa' },
                  ].map(f => (
                    <TouchableOpacity
                      key={f.key}
                      style={[styles.filterChip, orderFilter === f.key && styles.filterChipActive]}
                      onPress={() => setOrderFilter(f.key)}
                    >
                      <Text style={[styles.filterChipText, orderFilter === f.key && styles.filterChipTextActive]}>
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                  {filteredOrders.length === 0 ? (
                    <View style={styles.emptyCardContainer}>
                      <Ionicons name="receipt-outline" size={48} color={COLORS.textMuted} />
                      <Text style={styles.emptyTitle}>Belum Ada Pesanan</Text>
                      <Text style={styles.emptySubtitle}>Pesan ojek atau titip makanan di halaman Beranda</Text>
                    </View>
                  ) : (
                    filteredOrders.map(order => (
                      <TouchableOpacity
                        key={order.id}
                        style={styles.orderListItem}
                        onPress={() => {
                          setSelectedOrderId(order.id);
                          setTrackingModalVisible(true);
                        }}
                      >
                        <View style={styles.orderListItemHeader}>
                          <View style={[styles.serviceTypeBadge, order.layanan === 'ojek' ? styles.badgeOjek : styles.badgeJastip]}>
                            <Text style={[styles.serviceTypeText, { color: order.layanan === 'ojek' ? '#B45309' : COLORS.accent }]}>
                              {order.layanan.toUpperCase()}
                            </Text>
                          </View>
                          <View style={[
                            styles.statusBadgeSmall,
                            order.status === 'SELESAI' && { backgroundColor: '#E8F5E9' },
                            order.status === 'BATAL' && { backgroundColor: '#F3F4F6' },
                            order.status === 'SENGKETA' && { backgroundColor: '#FFEBEE' },
                          ]}>
                            <Text style={[
                              styles.statusBadgeSmallText,
                              order.status === 'SELESAI' && { color: COLORS.success },
                              order.status === 'BATAL' && { color: COLORS.textMuted },
                              order.status === 'SENGKETA' && { color: COLORS.danger },
                            ]}>
                              {order.status}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.orderRouteText}>
                          {order.layanan === 'ojek'
                            ? `${order.pickup_nama} ➔ ${order.destination_nama}`
                            : `Beli di: ${order.warung_nama} ➔ ${order.pickup_nama}`}
                        </Text>

                        <View style={styles.orderListItemFooter}>
                          <Text style={styles.orderDate}>{new Date(order.created_at).toLocaleDateString('id-ID')}</Text>
                          <Text style={styles.orderPrice}>Rp{order.total_harga.toLocaleString('id-ID')}</Text>
                        </View>

                        {/* Quick 4-digit preview if Ojek and active */}
                        {order.layanan === 'ojek' && ['MENUNGGU_DRIVER', 'DITERIMA', 'DI_TITIK_JEMPUT'].includes(order.status) && (
                          <View style={styles.quickCodeBanner}>
                            <Ionicons name="key" size={14} color="#B45309" />
                            <Text style={styles.quickCodeText}>Kode Naik: {order.kode_unik_4_digit}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>
              </View>
            )}

            {/* ===================== TAB 3: AKUN MAHASISWA ===================== */}
            {currentUser && activeTab === 'akun' && (
              <View style={{ flex: 1 }}>
                <View style={styles.accountTopBar}>
                  <View>
                    <Text style={styles.accountTopTitle}>Akun Mahasiswa</Text>
                    <Text style={styles.accountTopSubtitle}>Kelola akun PusJek kamu</Text>
                  </View>
                  <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={18} color="#DC2626" />
                    <Text style={styles.logoutButtonText}>Logout</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                  <View style={styles.accountCard}>
                    <Image source={{ uri: currentUser.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150' }} style={styles.avatarLarge} />
                    <Text style={styles.accountName}>{currentUser.nama}</Text>
                    <Text style={styles.accountEmail}>{currentUser.email}</Text>
                    <Text style={styles.accountDetails}>NIM: {currentUser.nim || '-' } • {currentUser.fakultas || '-'}</Text>
                    <Text style={styles.accountDetails}>HP: {currentUser.phone || '-'}</Text>
                  </View>

                  {/* DAFTAR MENJADI DRIVER KAMPUS ALA GOJEK */}
                  <View style={styles.menuCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                      <Ionicons name="bicycle" size={20} color={COLORS.primary} style={{ marginRight: 6 }} />
                      <Text style={styles.menuHeaderTitle}>PENDAFTARAN MITRA DRIVER</Text>
                    </View>
                    <Text style={styles.applyDesc}>
                      Daftar resmi ala Gojek untuk mahasiswa aktif. Dapatkan penghasilan dengan antar jemput dan jastip di sekitar kampus.
                    </Text>
                    <TouchableOpacity
                      style={styles.applyBtn}
                      onPress={() => setDriverRegModalVisible(true)}
                    >
                      <Ionicons name="id-card-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                      <Text style={styles.applyBtnText}>Daftar / Cek Status Driver ➔</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            )}
          </View>

          {/* BOTTOM NAV: PENGUNJUNG & MAHASISWA */}
          <View style={styles.bottomNav}>
            {!currentUser ? (
              <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('beranda')}>
                <Ionicons name="home" size={22} color={COLORS.primary} />
                <Text style={[styles.navText, styles.navTextActive]}>Beranda</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('beranda')}>
                  <Ionicons name={activeTab === 'beranda' ? 'home' : 'home-outline'} size={22}
                    color={activeTab === 'beranda' ? COLORS.primary : COLORS.textMuted} />
                  <Text style={[styles.navText, activeTab === 'beranda' && styles.navTextActive]}>Beranda</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('pesanan')}>
                  <Ionicons name={activeTab === 'pesanan' ? 'receipt' : 'receipt-outline'} size={22}
                    color={activeTab === 'pesanan' ? COLORS.primary : COLORS.textMuted} />
                  <Text style={[styles.navText, activeTab === 'pesanan' && styles.navTextActive]}>Pesanan</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('akun')}>
                  <Ionicons name={activeTab === 'akun' ? 'person' : 'person-outline'} size={22}
                    color={activeTab === 'akun' ? COLORS.primary : COLORS.textMuted} />
                  <Text style={[styles.navText, activeTab === 'akun' && styles.navTextActive]}>Akun</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      )}

      {/* TOMBOL MENGAMBANG AI CHAT */}
      <TouchableOpacity
        style={styles.aiFabButton}
        onPress={() => setAiChatVisible(true)}
        activeOpacity={0.85}
        accessibilityLabel="Buka Asisten AI PusJek"
      >
        <Ionicons name="sparkles" size={20} color="#FFF" />
        <Text style={styles.aiFabText}>Tanya AI</Text>
      </TouchableOpacity>

      <AIChatModal
        visible={aiChatVisible}
        currentUser={currentUser}
        onClose={() => setAiChatVisible(false)}
      />

      {/* MODALS */}
      {currentUser && (
        <>
      <BookingOjekModal
        visible={ojekModalVisible}
        currentUser={currentUser}
        userLocation={userLocation}
        onClose={() => setOjekModalVisible(false)}
        onOrderCreated={(order) => {
          setSelectedOrderId(order.id);
          setTrackingModalVisible(true);
          loadUserData();
        }}
      />

      <BookingJastipModal
        visible={jastipModalVisible}
        item={selectedJastipItem}
        currentUser={currentUser}
        userLocation={userLocation}
        onClose={() => setJastipModalVisible(false)}
        onOrderCreated={(order) => {
          setSelectedOrderId(order.id);
          setTrackingModalVisible(true);
          loadUserData();
        }}
      />

      <OrderTrackingModal
        visible={trackingModalVisible}
        orderId={selectedOrderId}
        currentUser={currentUser}
        userLocation={userLocation}
        onClose={() => setTrackingModalVisible(false)}
        onOrderUpdated={loadUserData}
        onOpenDispute={(ord) => {
          setDisputeTargetOrder(ord);
          setDisputeModalVisible(true);
        }}
        onOpenReview={(ord) => {
          setReviewTargetOrder(ord);
          setReviewModalVisible(true);
        }}
      />

      <DisputeModal
        visible={disputeModalVisible}
        order={disputeTargetOrder}
        currentUser={currentUser}
        onClose={() => setDisputeModalVisible(false)}
        onDisputeCreated={loadUserData}
      />

      <ReviewModal
        visible={reviewModalVisible}
        order={reviewTargetOrder}
        currentUser={currentUser}
        onClose={() => setReviewModalVisible(false)}
        onReviewSubmitted={loadUserData}
      />

      <DriverRegistrationModal
        visible={driverRegModalVisible}
        currentUser={currentUser}
        onClose={() => setDriverRegModalVisible(false)}
        onRegistered={() => {
          loadUserData();
        }}
      />
        </>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIconBox: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.sheet,
    backgroundColor: '#FEF3D9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F9B233',
    position: 'relative',
    marginBottom: 12,
  },
  brandJastipBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FDE8E2',
    borderWidth: 2,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  loadingScreenText: {
    marginTop: 8,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  demoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  demoBarLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
    marginRight: 8,
  },
  demoUserPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    backgroundColor: '#334155',
    marginRight: 6,
  },
  demoUserPillActive: {
    backgroundColor: COLORS.highlight,
  },
  demoUserText: {
    fontSize: 10,
    color: '#F8FAFC',
    fontWeight: '600',
  },
  demoUserTextActive: {
    color: '#1E293B',
    fontWeight: '800',
  },
  headerLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerLoginText: {
    marginLeft: 5,
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  mainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.bg,
  },
  headerProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  greetingText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  campusTag: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  roleSwitcherBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  adminRoleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.ink,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  adminRoleText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
  },
  saldoCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  saldoCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saldoLabel: {
    color: '#E0F2F1',
    fontSize: 12,
    fontWeight: '600',
  },
  saldoVal: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  heldSaldoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.highlightSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    marginTop: 6,
  },
  heldSaldoText: {
    fontSize: 10,
    color: '#92400E',
    fontWeight: '700',
  },
  topUpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.highlight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  topUpBtnText: {
    color: '#78350F',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitleRow: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  sectionMainTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  serviceTilesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  serviceTile: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  serviceIconTileOjek: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.highlightSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  serviceIconTileJastip: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  serviceDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginVertical: 4,
    lineHeight: 15,
  },
  serviceFooterPill: {
    backgroundColor: COLORS.highlightSoft,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  serviceFooterPillOrange: {
    backgroundColor: COLORS.accentSoft,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  servicePillTextOjek: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  servicePillTextJastip: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.accent,
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: '#B2DFDB',
  },
  promoBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  promoBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '800',
  },
  promoTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  promoSub: {
    fontSize: 11,
    color: COLORS.primaryDark,
    marginTop: 2,
    lineHeight: 15,
  },
  sectionHeaderFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  badgeOnlineCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  horizontalScroll: {
    marginVertical: SPACING.xs,
  },
  driverCardHome: {
    width: 220,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 10,
  },
  driverAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  driverCardName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  driverCardMotor: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  driverRatingBadges: {
    flexDirection: 'row',
    marginTop: 8,
  },
  rateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3D9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
  },
  rateChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
    marginLeft: 3,
  },
  driverCapacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  capacityText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginRight: 4,
  },
  capacityStatus: {
    fontSize: 11,
    fontWeight: '700',
  },
  orderDriverBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: 10,
  },
  orderDriverBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  jastipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  jastipCardItem: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    overflow: 'hidden',
  },
  jastipImg: {
    width: '100%',
    height: 95,
  },
  jastipCardContent: {
    padding: 8,
  },
  jastipItemName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  jastipItemWarung: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginVertical: 2,
  },
  jastipPriceRow: {
    marginTop: 4,
  },
  jastipPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.accent,
  },
  jastipFee: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  jastipFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  jastipSlotText: {
    fontSize: 9,
    color: COLORS.success,
    fontWeight: '700',
  },
  titipBtnMini: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  titipBtnMiniText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },
  ordersContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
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
  emptyCardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  orderListItem: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  orderListItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  serviceTypeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  statusBadgeSmall: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusBadgeSmallText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  orderRouteText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginVertical: 8,
  },
  orderListItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  orderPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  quickCodeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3D9',
    padding: 6,
    borderRadius: RADIUS.sm,
    marginTop: 8,
  },
  quickCodeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
    marginLeft: 6,
  },
  saldoCardLarge: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  walletHeaderTitle: {
    color: '#E0F2F1',
    fontSize: 13,
    fontWeight: '600',
  },
  walletSaldoBig: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '800',
    marginVertical: 4,
  },
  walletHeldSubtitle: {
    color: '#B2DFDB',
    fontSize: 12,
  },
  walletTopUpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    marginTop: 12,
  },
  walletTopUpButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  txIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  txDate: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
  accountTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.bg,
  },
  accountTopTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  accountTopSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  logoutButtonText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
  },
  accountCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: COLORS.primary,
    marginBottom: 8,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  accountEmail: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  accountDetails: {
    fontSize: 12,
    color: COLORS.ink,
    marginTop: 2,
  },
  menuCard: {
    backgroundColor: '#FFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  menuHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuRowText: {
    fontSize: 13,
    color: COLORS.ink,
    fontWeight: '600',
    marginLeft: 10,
  },
  applyDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 10,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    height: 44,
    borderRadius: RADIUS.md,
  },
  applyBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3D9',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#FDE68A',
    justifyContent: 'space-between',
  },
  offlineBannerText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  offlineRetryBtn: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    marginLeft: 8,
  },
  offlineRetryText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  aiFabButton: {
    position: 'absolute',
    right: 16,
    bottom: 74,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    shadowColor: '#12254A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    zIndex: 50,
  },
  aiFabText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
});