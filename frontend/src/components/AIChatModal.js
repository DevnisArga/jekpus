import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { api } from '../services/api';

const DEFAULT_SUGGESTIONS = [
  'Menu jastip yang ready apa?',
  'Estimasi tarif ojek kampus',
  'Cara daftar jadi driver',
  'Titik jemput di mana saja?'
];

export default function AIChatModal({ visible, currentUser, onClose }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState('smart');
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (visible && messages.length === 0) {
      const nama = currentUser?.nama ? currentUser.nama.split(' ')[0] : 'Teman';
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Halo ${nama}! 👋 Aku **Asisten PusJek**.\n\nAda yang bisa kubantu soal ojek kampus, menu jastip hari ini, tarif, atau pendaftaran driver?`,
          time: formatTime(new Date())
        }
      ]);
    }
  }, [visible]);

  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, loading]);

  const formatTime = (date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const handleSend = async (overrideText = null) => {
    const text = (overrideText !== null ? overrideText : inputText).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: formatTime(new Date())
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (overrideText === null) setInputText('');
    setLoading(true);

    try {
      const res = await api.chatAI({
        message: text,
        history: nextMessages.slice(-8).map(m => ({ sender: m.sender, text: m.text })),
        userId: currentUser?.id || null
      });

      if (res.success) {
        setAiMode(res.mode || 'local');
        if (Array.isArray(res.quickSuggestions) && res.quickSuggestions.length > 0) {
          setSuggestions(res.quickSuggestions);
        }
        setMessages(prev => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: res.reply,
            time: formatTime(new Date())
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: 'Maaf, koneksi ke server PusJek sedang gangguan. Coba kirim ulang sebentar lagi ya.',
          time: formatTime(new Date())
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const nama = currentUser?.nama ? currentUser.nama.split(' ')[0] : 'Teman';
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: `Obrolan direset. Halo lagi ${nama}! 👋 Mau tanya apa seputar PusJek?`,
        time: formatTime(new Date())
      }
    ]);
    setSuggestions(DEFAULT_SUGGESTIONS);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.aiAvatar}>
                <Ionicons name="sparkles" size={20} color="#FFF" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Asisten PusJek</Text>
                <View style={styles.statusRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.headerSubtitle}>
                    {aiMode === 'gemini' ? 'Gemini AI • Online' : 'Smart Assistant • Online'}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={handleReset} style={styles.iconBtn} accessibilityLabel="Reset chat">
                <Ionicons name="refresh" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.iconBtn} accessibilityLabel="Tutup chat">
                <Ionicons name="close" size={24} color={COLORS.ink} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Chat Messages */}
          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <View
                  key={msg.id}
                  style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAI]}
                >
                  {!isUser && (
                    <View style={styles.miniBotBadge}>
                      <Ionicons name="sparkles" size={12} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
                    <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAI]}>
                      {msg.text.replace(/\*\*/g, '')}
                    </Text>
                    <Text style={[styles.timeText, isUser ? styles.timeTextUser : styles.timeTextAI]}>
                      {msg.time}
                    </Text>
                  </View>
                </View>
              );
            })}

            {loading && (
              <View style={[styles.bubbleRow, styles.bubbleRowAI]}>
                <View style={styles.miniBotBadge}>
                  <Ionicons name="sparkles" size={12} color={COLORS.primary} />
                </View>
                <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text style={styles.typingText}>Asisten sedang mengetik...</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Quick Prompt Chips */}
          <View style={styles.suggestionsWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsRow}>
              {suggestions.map((q, idx) => (
                <TouchableOpacity
                  key={`sug-${idx}`}
                  style={styles.suggestionChip}
                  onPress={() => handleSend(q)}
                  disabled={loading}
                >
                  <Text style={styles.suggestionText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Input Bar */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Tanya menu jastip, tarif, atau cara daftar..."
              placeholderTextColor={COLORS.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
              multiline
              maxLength={400}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!inputText.trim() || loading) && styles.sendBtnDisabled]}
              onPress={() => handleSend()}
              disabled={!inputText.trim() || loading}
            >
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 37, 74, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    height: '84%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 5,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 6,
    marginLeft: 4,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  bubbleRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    alignItems: 'flex-end',
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowAI: {
    justifyContent: 'flex-start',
  },
  miniBotBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    marginBottom: 2,
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleAI: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTextUser: {
    color: '#FFF',
  },
  bubbleTextAI: {
    color: COLORS.ink,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeTextUser: {
    color: 'rgba(255,255,255,0.75)',
  },
  timeTextAI: {
    color: COLORS.textMuted,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingText: {
    marginLeft: 8,
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  suggestionsWrap: {
    backgroundColor: COLORS.bg,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  suggestionsRow: {
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(31, 138, 130, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginRight: 6,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    maxHeight: 96,
    fontSize: 14,
    color: COLORS.ink,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  sendBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
});
