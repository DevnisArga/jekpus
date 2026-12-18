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

export default function ReviewModal({ visible, order, currentUser, onClose, onReviewSubmitted }) {
  const [stars, setStars] = useState(5);
  const [ulasan, setUlasan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.rateDriver(order.id, {
        userId: currentUser.id,
        bintang: stars,
        ulasan: ulasan.trim()
      });

      if (res.success) {
        Alert.alert('Terima Kasih!', 'Penilaian Anda membantu menjaga kualitas komunitas kampus.');
        onReviewSubmitted && onReviewSubmitted();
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
            <Text style={styles.title}>Beri Nilai Driver</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <Text style={styles.driverName}>Driver: {order.driver_nama}</Text>
          <Text style={styles.subtitle}>Layanan: {order.layanan?.toUpperCase()}</Text>

          {/* Star selector */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <TouchableOpacity key={s} onPress={() => setStars(s)} style={styles.starBtn}>
                <Ionicons
                  name={s <= stars ? 'star' : 'star-outline'}
                  size={36}
                  color={s <= stars ? '#F59E0B' : '#D1D5DB'}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.starText}>{stars} dari 5 Bintang</Text>

          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholder="Tulis ulasan Anda (misal: tepat waktu, helm bersih, makanan aman)"
            value={ulasan}
            onChangeText={setUlasan}
          />

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>Kirim Penilaian</Text>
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
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  closeBtn: {
    padding: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F3F4F6',
  },
  driverName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 6,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  starsRow: {
    flexDirection: 'row',
    marginVertical: SPACING.sm,
  },
  starBtn: {
    padding: 6,
  },
  starText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
    marginBottom: SPACING.md,
  },
  textArea: {
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
    height: 80,
    marginBottom: SPACING.md,
  },
  submitBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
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

