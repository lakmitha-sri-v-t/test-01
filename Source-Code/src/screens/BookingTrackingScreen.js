import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useAppData } from '../context/AppDataContext';
import { PrimaryButton, StatusBadge } from '../components/CommonUI';
import { BOOKING_STATUSES, COLORS, SHADOWS, STATUS_COLORS } from '../theme/colors';

export default function BookingTrackingScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { bookings, updateBookingStatus } = useAppData();
  const booking = bookings.find((b) => b.id === bookingId);
  const [locationText, setLocationText] = useState('Fetching location permission...');

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationText('Location permission denied — showing estimated ETA.');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setLocationText(
          `Your GPS: ${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`
        );
      } catch (err) {
        setLocationText('Live GPS unavailable on this device/emulator.');
      }
    })();
  }, []);

  if (!booking) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: COLORS.textSecondary }}>Booking not found.</Text>
      </View>
    );
  }

  const currentIdx = BOOKING_STATUSES.indexOf(booking.status);

  const advanceStatus = () => {
    const nextOrder = ['Pending', 'Confirmed', 'Technician Assigned', 'On the Way', 'In Progress', 'Completed'];
    const idx = nextOrder.indexOf(booking.status);
    if (idx >= 0 && idx < nextOrder.length - 1) {
      updateBookingStatus(booking.id, nextOrder[idx + 1]);
    }
  };

  const cancelBooking = () => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this booking?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: () => updateBookingStatus(booking.id, 'Cancelled') },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.bookingId}>{booking.id}</Text>
          <StatusBadge status={booking.status} styleMap={STATUS_COLORS} />
        </View>
        <Text style={styles.service}>{booking.serviceName}</Text>
        <Text style={styles.meta}>{booking.description}</Text>
        <Text style={styles.meta}>📍 {booking.address}</Text>
        <Text style={styles.meta}>📅 {booking.date} at {booking.time}</Text>
        {booking.photoUrl ? <Image source={{ uri: booking.photoUrl }} style={styles.photo} /> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Technician & Arrival Tracking</Text>
        <View style={styles.techRow}>
          <View style={styles.techAvatar}>
            <Ionicons name="person" size={24} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.techName}>{booking.technicianName}</Text>
            <Text style={styles.techMeta}>ETA: ~{booking.etaMinutes} minutes</Text>
            <Text style={styles.gpsText}>{locationText}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Live Status Timeline</Text>
        {BOOKING_STATUSES.slice(0, 6).map((step, index) => {
          const done = booking.status !== 'Cancelled' && index <= currentIdx;
          return (
            <View key={step} style={styles.stepRow}>
              <Ionicons
                name={done ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={done ? COLORS.success : COLORS.textMuted}
              />
              <Text style={[styles.stepText, done && styles.stepTextDone]}>{step}</Text>
            </View>
          );
        })}
      </View>

      {booking.status !== 'Completed' && booking.status !== 'Cancelled' && (
        <View style={{ gap: 10 }}>
          <PrimaryButton title="Simulate Next Status Update" onPress={advanceStatus} />
          <PrimaryButton
            title="Cancel Booking"
            variant="outline"
            onPress={cancelBooking}
            style={{ borderColor: COLORS.danger }}
          />
        </View>
      )}

      {booking.status === 'Completed' && (
        <View style={{ gap: 10 }}>
          <PrimaryButton
            title="Rate & Review Service"
            onPress={() => navigation.navigate('Review', { booking })}
          />
          <TouchableOpacity style={styles.warrantyBtn} onPress={() => navigation.navigate('Warranty')}>
            <Ionicons name="shield-checkmark" size={18} color={COLORS.success} />
            <Text style={styles.warrantyBtnText}>View Digital Receipt & 30-Day Warranty</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 40 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 14, ...SHADOWS.card },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  bookingId: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  service: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  photo: { width: '100%', height: 160, borderRadius: 10, marginTop: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  techRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  techAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  techName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  techMeta: { fontSize: 13, color: COLORS.primary, fontWeight: '600', marginTop: 2 },
  gpsText: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  stepText: { fontSize: 14, color: COLORS.textSecondary },
  stepTextDone: { color: COLORS.text, fontWeight: '700' },
  warrantyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.successLight,
  },
  warrantyBtnText: { color: '#047857', fontWeight: '700', fontSize: 14 },
});
