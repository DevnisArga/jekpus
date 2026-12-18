import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, setAuthToken } from '../services/api';
import { saveAuthToken } from '../services/authStorage';

// Komponen Field diletakkan DI LUAR AuthScreen agar TextInput
// tidak dibuat ulang setiap kali state berubah saat pengguna mengetik.
const Field = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
}) => (
  <View style={styles.inputBox}>
    <Ionicons name={icon} size={20} color="#64748B" />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType || 'default'}
      autoCapitalize="none"
      autoCorrect={false}
      blurOnSubmit={false}
    />
  </View>
);

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('home');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Perhatian', 'Email dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);

      if (res.success && res.user) {
        if (res.token) {
          await saveAuthToken(res.token);
          setAuthToken(res.token);
        }
        onAuthenticated(res.user, res.token);
      } else {
        Alert.alert('Login gagal', res.message || 'Tidak dapat masuk.');
      }
    } catch (err) {
      Alert.alert('Login gagal', err.message || 'Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!nama.trim() || !email.trim() || !phone.trim() || !password) {
      Alert.alert('Perhatian', 'Semua data wajib diisi.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Perhatian', 'Password minimal 8 karakter.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        nama: nama.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });

      if (res.success && res.user) {
        if (res.token) {
          await saveAuthToken(res.token);
          setAuthToken(res.token);
        }
        Alert.alert('Berhasil', 'Pendaftaran berhasil. Selamat datang di PusJek!');
        onAuthenticated(res.user, res.token);
      } else {
        Alert.alert('Registrasi gagal', res.message || 'Pendaftaran tidak berhasil.');
      }
    } catch (err) {
      Alert.alert('Registrasi gagal', err.message || 'Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (nextMode) => {
    setMode(nextMode);
    setNama('');
    setEmail('');
    setPhone('');
    setPassword('');
    setShowPassword(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoBox}>
            <Ionicons name="bicycle" size={48} color="#F59E0B" />
            <View style={styles.bagIcon}>
              <Ionicons name="bag-handle" size={19} color="#F97316" />
            </View>
          </View>

          <Text style={styles.brand}>
            Kampus<Text style={{ color: '#F97316' }}>Jek</Text>
          </Text>
          <Text style={styles.tagline}>Ojek & Jastip Mahasiswa</Text>

          {mode === 'home' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Selamat Datang!</Text>
              <Text style={styles.description}>
                Nikmati layanan antar jemput dan jasa titip makanan dengan
                mudah di lingkungan kampus.
              </Text>

              <View style={styles.serviceRow}>
                <View style={styles.serviceItem}>
                  <Ionicons name="bicycle" size={30} color="#D97706" />
                  <Text style={styles.serviceText}>Ojek Mahasiswa</Text>
                </View>
                <View style={styles.serviceItem}>
                  <Ionicons name="fast-food" size={30} color="#EA580C" />
                  <Text style={styles.serviceText}>Jastip Makanan</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => resetForm('login')}
              >
                <Text style={styles.primaryButtonText}>Login</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => resetForm('register')}
              >
                <Text style={styles.secondaryButtonText}>Daftar Akun Baru</Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'login' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Login Akun</Text>
              <Text style={styles.description}>
                Masuk untuk menggunakan layanan PusJek.
              </Text>

              <Field
                icon="mail-outline"
                placeholder="Alamat email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />

              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={20} color="#64748B" />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  blurOnSubmit={false}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Masuk</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => resetForm('register')}>
                <Text style={styles.linkText}>Belum punya akun? Daftar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => resetForm('home')}>
                <Text style={styles.backText}>Kembali</Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'register' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Buat Akun Baru</Text>
              <Text style={styles.description}>
                Daftarkan diri untuk mulai menggunakan PusJek.
              </Text>

              <Field
                icon="person-outline"
                placeholder="Nama lengkap"
                value={nama}
                onChangeText={setNama}
              />
              <Field
                icon="mail-outline"
                placeholder="Email pribadi / Gmail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
              <Field
                icon="call-outline"
                placeholder="Nomor HP"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={20} color="#64748B" />
                <TextInput
                  style={styles.input}
                  placeholder="Password minimal 8 karakter"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  blurOnSubmit={false}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Daftar Sekarang</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => resetForm('login')}>
                <Text style={styles.linkText}>Sudah punya akun? Login</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => resetForm('home')}>
                <Text style={styles.backText}>Kembali</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.footer}>PusJek • Solusi mobilitas mahasiswa</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9ED' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoBox: {
    width: 85,
    height: 85,
    borderRadius: 25,
    backgroundColor: '#FEF3C7',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FBBF24',
  },
  bagIcon: {
    position: 'absolute',
    right: -7,
    bottom: -5,
    backgroundColor: '#FFEDD5',
    padding: 7,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  brand: {
    fontSize: 31,
    fontWeight: '900',
    color: '#173B35',
    textAlign: 'center',
    marginTop: 15,
  },
  tagline: {
    textAlign: 'center',
    color: '#64748B',
    marginBottom: 25,
    fontSize: 13,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#F1E8D7',
    elevation: 3,
  },
  heading: { fontSize: 23, fontWeight: '800', color: '#173B35' },
  description: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 20,
  },
  serviceRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  serviceItem: {
    flex: 1,
    backgroundColor: '#FFF9ED',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
  },
  serviceText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  inputBox: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 13,
    backgroundColor: '#FFF',
  },
  input: {
    flex: 1,
    minHeight: 50,
    marginLeft: 10,
    color: '#1E293B',
    fontSize: 14,
    paddingVertical: 10,
  },
  primaryButton: {
    height: 52,
    borderRadius: 13,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  secondaryButton: {
    height: 50,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  secondaryButtonText: { color: '#B45309', fontWeight: '800' },
  linkText: {
    textAlign: 'center',
    color: '#D97706',
    fontWeight: '700',
    marginTop: 20,
  },
  backText: { textAlign: 'center', color: '#64748B', marginTop: 15 },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 25,
  },
});