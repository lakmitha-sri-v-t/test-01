import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppData } from '../context/AppDataContext';
import { StatusBadge } from '../components/CommonUI';
import { COLORS, SHADOWS, STATUS_COLORS } from '../theme/colors';

const TABS = ['Upcoming', 'Completed', 'Cancelled'];

export default function BookingsHistoryScreen({ navigation }) {
  const { bookings } = useAppData();
  const [tab, setTab] = useState('Upcoming');

  const filtered = bookings.filter((b) => {
    if (tab === 'Completed') return b.status === 'Completed';
    if (tab === 'Cancelled') return b.status === 'Cancelled';
    return b.status !== 'Completed' && b.status !== 'Cancelled';
  });

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>No {tab.toLowerCase()} bookings found.</Text>
        ) : (
          filtered.map((b) => (
            <TouchableOpacity
              key={b.id}
              style={styles.card}
              onPress={() => navigation.navigate('BookingTracking', { bookingId: b.id })}
            >
              <View style={styles.topRow}>
                <Text style={styles.service}>{b.serviceName}</Text>
                <StatusBadge status={b.status} styleMap={STATUS_COLORS} />
              </View>
              <Text style={styles.meta}>Booking ID: {b.id}</Text>
              <Text style={styles.meta}>{b.date} • {b.time}</Text>
              <Text style={styles.meta}>Technician: {b.technicianName}</Text>
              <View style={styles.bottomRow}>
                <Text style={styles.payText}>{b.paymentMethod} ({b.paymentStatus})</Text>
                <Text style={styles.amount}>₹{b.totalAmount}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  tabRow: { flexDirection: 'row', padding: 14, gap: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFF' },
  list: { paddingHorizontal: 14, paddingBottom: 30 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40, fontSize: 14 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 12, ...SHADOWS.card },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  service: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  payText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  amount: { fontSize: 15, fontWeight: '800', color: COLORS.text },
});
