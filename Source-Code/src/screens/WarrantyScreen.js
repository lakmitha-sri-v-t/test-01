import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppData } from '../context/AppDataContext';
import { COLORS, SHADOWS } from '../theme/colors';

export default function WarrantyScreen() {
  const { warranties } = useAppData();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Digital Receipts & Warranties</Text>
      {warranties.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="shield-checkmark-outline" size={38} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>
            Warranties and receipts are automatically generated when a booking is marked Completed.
          </Text>
        </View>
      ) : (
        warranties.map((w) => (
          <View key={w.id} style={styles.card}>
            <View style={styles.topRow}>
              <Ionicons name="shield-checkmark" size={22} color={COLORS.success} />
              <Text style={styles.id}>{w.id}</Text>
              <Text style={styles.badge}>{w.durationDays} Days</Text>
            </View>
            <Text style={styles.service}>{w.serviceName}</Text>
            <Text style={styles.meta}>Booking: {w.bookingId}</Text>
            <Text style={styles.meta}>Technician: {w.technicianName}</Text>
            <Text style={styles.meta}>Service Date: {w.serviceDate}</Text>
            <Text style={styles.meta}>Amount Paid: ₹{w.totalPaid}</Text>
            <Text style={styles.terms}>{w.terms}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 32 },
  heading: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  emptyCard: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 28, alignItems: 'center', gap: 10, ...SHADOWS.card },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 19 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 12, ...SHADOWS.card },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  id: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  badge: {
    backgroundColor: COLORS.successLight,
    color: '#047857',
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  service: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  terms: { fontSize: 12, color: COLORS.textMuted, marginTop: 10, fontStyle: 'italic' },
});
