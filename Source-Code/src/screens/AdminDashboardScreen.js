import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { PrimaryButton, StatusBadge } from '../components/CommonUI';
import { COLORS, SHADOWS, STATUS_COLORS } from '../theme/colors';

export default function AdminDashboardScreen() {
  const { isAdmin } = useAuth();
  const { services, technicians, bookings, reviews, complaints, updateBookingStatus, addTechnician, updateServicePrice } = useAppData();
  const [techName, setTechName] = useState('');
  const [techSpec, setTechSpec] = useState('Plumbing');
  const [priceEdits, setPriceEdits] = useState({});

  if (!isAdmin) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={styles.deniedTitle}>Access Restricted</Text>
        <Text style={styles.deniedSub}>Only administrator accounts can access the Admin Dashboard.</Text>
      </View>
    );
  }

  const totalRevenue = bookings
    .filter((b) => b.status === 'Completed')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const handleAddTech = async () => {
    if (!techName.trim()) {
      Alert.alert('Required', 'Enter technician name.');
      return;
    }
    await addTechnician({
      name: techName.trim(),
      specialization: techSpec,
      experience: '3 years',
      phone: '+91 98000 00000',
    });
    setTechName('');
    Alert.alert('Added', 'Technician added successfully.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Admin Management</Text>

      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiVal}>{bookings.length}</Text>
          <Text style={styles.kpiLabel}>Bookings</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiVal}>{technicians.length}</Text>
          <Text style={styles.kpiLabel}>Technicians</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiVal}>₹{totalRevenue}</Text>
          <Text style={styles.kpiLabel}>Revenue</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Add Technician</Text>
        <TextInput
          style={styles.input}
          placeholder="Technician full name"
          value={techName}
          onChangeText={setTechName}
        />
        <TextInput
          style={styles.input}
          placeholder="Specialization (Plumbing / Electrical / Carpentry / AC Repair)"
          value={techSpec}
          onChangeText={setTechSpec}
        />
        <PrimaryButton title="Add Technician" onPress={handleAddTech} />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Manage Service Pricing</Text>
        {services.map((s) => (
          <View key={s.id} style={styles.priceRow}>
            <Text style={styles.priceName}>{s.name}</Text>
            <TextInput
              style={styles.priceInput}
              keyboardType="numeric"
              defaultValue={String(s.basePrice)}
              onChangeText={(val) => setPriceEdits({ ...priceEdits, [s.id]: val })}
            />
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => {
                const next = Number(priceEdits[s.id]);
                if (!Number.isNaN(next) && next > 0) {
                  updateServicePrice(s.id, next);
                  Alert.alert('Updated', `${s.name} base price updated to ₹${next}.`);
                }
              }}
            >
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Manage Bookings ({bookings.length})</Text>
        {bookings.length === 0 ? (
          <Text style={styles.muted}>No bookings yet.</Text>
        ) : (
          bookings.map((b) => (
            <View key={b.id} style={styles.bookingRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bookingTitle}>{b.serviceName} ({b.id})</Text>
                <Text style={styles.muted}>{b.customerName} • ₹{b.totalAmount}</Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  updateBookingStatus(b.id, b.status === 'Completed' ? 'Confirmed' : 'Completed')
                }
              >
                <StatusBadge status={b.status} styleMap={STATUS_COLORS} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Reviews ({reviews.length}) & Complaints ({complaints.length})</Text>
        <Text style={styles.muted}>Tap any booking badge above to toggle completion status for reports.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 40 },
  deniedTitle: { fontSize: 20, fontWeight: '800', color: COLORS.danger },
  deniedSub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  heading: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  kpiCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 12, padding: 14, alignItems: 'center', ...SHADOWS.card },
  kpiVal: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  kpiLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sectionCard: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 14, ...SHADOWS.card },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  priceName: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  priceInput: { width: 80, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 6, textAlign: 'center' },
  saveBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  bookingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  bookingTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  muted: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
