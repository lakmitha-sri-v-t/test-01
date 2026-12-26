import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppData } from '../context/AppDataContext';
import { COLORS, SHADOWS } from '../theme/colors';

export default function NotificationsScreen({ navigation }) {
  const { notifications, markNotificationRead } = useAppData();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {notifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="notifications-off-outline" size={38} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No notifications yet.</Text>
        </View>
      ) : (
        notifications.map((n) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.card, !n.read && styles.unread]}
            onPress={() => {
              markNotificationRead(n.id);
              if (n.bookingId) {
                navigation.navigate('BookingTracking', { bookingId: n.bookingId });
              }
            }}
          >
            <Ionicons
              name={n.read ? 'notifications-outline' : 'notifications'}
              size={22}
              color={n.read ? COLORS.textMuted : COLORS.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{n.title}</Text>
              <Text style={styles.msg}>{n.message}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  emptyCard: { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyText: { color: COLORS.textSecondary, fontSize: 14 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  unread: { borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  msg: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
});
