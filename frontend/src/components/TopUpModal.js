import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function TopUpModal({ visible, currentUser, onClose, onTopUpSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const nominals = [20000, 50000, 100000, 200000];

  const handleTopUp = async (amount) => {
    setSubmitting(true);
    try {
      const res = await api.topUpWallet(currentUser.id, amount);
      if (res.success) {
        Alert.alert('Isi Saldo Berhasil', res.message);
        onTopUpSuccess && onTopUpSuccess();
        onClose();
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
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.iconBox}>
                <Ionicons name="wallet" size={22} color={COLORS.highlight} />
              </View>
              <View>
                <Text style={styles.title}>Isi Saldo Dompet</Text>
                <Text style={styles.subtitle}>Simulasi Saldo Internal Mahasiswa</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <Text style={styles.balanceInfo}>
            Saldo Anda Saat Ini: <Text style={styles.balanceVal}>Rp{Math.floor(currentUser?.saldo || 0).toLocaleString('id-ID')}</Text>
          </Text>

          <Text style={styles.chooseLabel}>Pilih Nominal Isi Saldo:</Text>
          <View style={styles.grid}>
            {nominals.map((nom) => (
              <TouchableOpacity
                key={nom}
                style={styles.nominalCard}
                onPress={() => handleTopUp(nom)}
                disabled={submitting}
              >
                <Text style={styles.nominalText}>+Rp{nom.toLocaleString('id-ID')}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {submitting && (
            <ActivityIndicator color={COLORS.primary} style={{ marginTop: 16 }} />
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
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sheet,
    padding: SPACING.lg,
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
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.highlightSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  closeBtn: {
    padding: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F3F4F6',
  },
  balanceInfo: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  balanceVal: {
    fontWeight: '700',
    color: COLORS.ink,
  },
  chooseLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: SPACING.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nominalCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  nominalText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
});

