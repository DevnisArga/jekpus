import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'kampusjek_auth_token';
const USER_KEY = 'kampusjek_user_cache';

// In-memory fallback jika platform web atau penyimpanan belum siap
let memoryStorage = {};

async function isSecureStoreAvailable() {
  try {
    if (Platform.OS === 'web') return false;
    return await SecureStore.isAvailableAsync();
  } catch (e) {
    return false;
  }
}

/**
 * Menyimpan token autentikasi secara aman
 */
export async function saveAuthToken(token) {
  if (!token) return;
  try {
    const available = await isSecureStoreAvailable();
    if (available) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      memoryStorage[TOKEN_KEY] = token;
    }
  } catch (error) {
    console.error('Gagal menyimpan token ke SecureStore:', error);
    memoryStorage[TOKEN_KEY] = token;
  }
}

/**
 * Mengambil token autentikasi dari SecureStore
 */
export async function getAuthToken() {
  try {
    const available = await isSecureStoreAvailable();
    if (available) {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } else if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(TOKEN_KEY);
    } else {
      return memoryStorage[TOKEN_KEY] || null;
    }
  } catch (error) {
    console.error('Gagal mengambil token dari SecureStore:', error);
    return memoryStorage[TOKEN_KEY] || null;
  }
}

/**
 * Menghapus token autentikasi saat logout
 */
export async function removeAuthToken() {
  try {
    const available = await isSecureStoreAvailable();
    if (available) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    }
    delete memoryStorage[TOKEN_KEY];
    delete memoryStorage[USER_KEY];
  } catch (error) {
    console.error('Gagal menghapus token dari SecureStore:', error);
    delete memoryStorage[TOKEN_KEY];
    delete memoryStorage[USER_KEY];
  }
}

/**
 * Cache profil pengguna (opsional untuk offline fallback, tidak menyimpan password)
 */
export async function saveUserCache(user) {
  if (!user) return;
  try {
    const safeUser = { ...user };
    delete safeUser.password;
    delete safeUser.password_hash;
    const str = JSON.stringify(safeUser);
    const available = await isSecureStoreAvailable();
    if (available) {
      await SecureStore.setItemAsync(USER_KEY, str);
    } else if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(USER_KEY, str);
    } else {
      memoryStorage[USER_KEY] = str;
    }
  } catch (e) {
    // Non-fatal
  }
}

export async function getUserCache() {
  try {
    let str = null;
    const available = await isSecureStoreAvailable();
    if (available) {
      str = await SecureStore.getItemAsync(USER_KEY);
    } else if (typeof window !== 'undefined' && window.localStorage) {
      str = window.localStorage.getItem(USER_KEY);
    } else {
      str = memoryStorage[USER_KEY];
    }
    return str ? JSON.parse(str) : null;
  } catch (e) {
    return null;
  }
}

