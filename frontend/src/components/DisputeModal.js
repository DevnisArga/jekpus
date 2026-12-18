import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

export default function DisputeModal({ visible, order, currentUser, onClose, onDisputeCreated }) {
  const [alasan, setAlasan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!alasan.trim()) {
      Alert.alert('Peringatan', 'Silakan tuliskan alasan sengketa secara rinci.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createDispute({
        orderId: order.id,
        pelaporId: currentUser.id,
        alasan: alasan.trim()
      });

      if (res.success) {
        Alert.alert(
          'Sengketa Diajukan',
          'Pesanan telah dibekukan. Biro Kemahasiswaan / Admin PusJek akan meninjau jejak audit dan menentukan pengembalian dana.'
        );
        onDisputeCreated && onDisputeCreated();
        onClose();
      }
    } catch (err) {
      Alert.alert('Galat', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!order) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.iconBox}>
                <Ionicons name="warning" size={22} color={COLORS.danger} />
              </View>
              <View>
                <Text style={styles.title}>Ajukan Sengketa Pesanan</Text>
                <Text style={styles.subtitle}>Pesanan #{order.order_number}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <View style={styles.infoBanner}>
            <Ionicons name="information-circle" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
            <Text style={styles.infoText}>
              Pesanan akan dibekukan sehingga status tidak dapat diselesaikan oleh driver sampai ada keputusan admin (PRD FR-DSP-01).
            </Text>
          </View>

          <Text style={styles.inputLabel}>Jelaskan Permasalahan / Alasan Sengketa:</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Contoh: Driver tidak datang ke titik jemput setelah 15 menit, atau makanan yang dibeli salah / tumpah."
            value={alasan}
            onChangeText={setAlasan}
          />

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>Kirim Laporan Sengketa</Text>
            )}
          </TouchableOpacity>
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
    backgroundColor: '#FDE8E2',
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
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  infoText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.primaryDark,
    lineHeight: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 6,
  },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
    height: 100,
    marginBottom: SPACING.md,
  },
  submitBtn: {
    backgroundColor: COLORS.danger,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

