import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { PrimaryButton } from '../components/CommonUI';
import { COLORS, SHADOWS } from '../theme/colors';

const PAYMENT_METHODS = ['UPI', 'Cash on Service', 'Online Card/NetBanking'];

export default function BookingScreen({ route, navigation }) {
  const { service: initialService } = route.params || {};
  const { profile } = useAuth();
  const { services, createBooking } = useAppData();

  const [selectedService, setSelectedService] = useState(initialService || services[0]);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState(profile?.address || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00 AM');
  const [photoUri, setPhotoUri] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [submitting, setSubmitting] = useState(false);

  const priceBreakdown = {
    basePrice: selectedService.basePrice,
    inspectionFee: selectedService.inspectionFee,
    additionalEstimate: selectedService.additionalEstimate,
    total:
      selectedService.basePrice +
      selectedService.inspectionFee +
      selectedService.additionalEstimate,
  };

  const capturePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Camera permission is required to capture problem photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Gallery permission is required to upload problem photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleConfirm = async () => {
    if (!description.trim() || !address.trim()) {
      Alert.alert('Incomplete Form', 'Please describe the repair problem and enter your address.');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await createBooking({
        service: selectedService,
        description: description.trim(),
        address: address.trim(),
        date: date.trim(),
        time: time.trim(),
        photoUri,
        paymentMethod,
        priceBreakdown,
      });
      Alert.alert(
        'Booking Confirmed!',
        `Booking ${booking.id} confirmed. ${booking.technicianName} has been assigned.`,
        [{ text: 'Track Booking', onPress: () => navigation.replace('BookingTracking', { bookingId: booking.id }) }]
      );
    } catch (err) {
      Alert.alert('Booking Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Select Service Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        {services.map((s) => {
          const active = s.id === selectedService.id;
          return (
            <TouchableOpacity
              key={s.id}
              onPress={() => setSelectedService(s)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{s.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={styles.label}>Problem Description</Text>
      <TextInput
        style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
        placeholder="Explain the issue (e.g., leaking kitchen pipe under sink)..."
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Upload Issue Photo (Optional)</Text>
      <View style={styles.photoBtnRow}>
        <TouchableOpacity style={styles.photoBtn} onPress={capturePhoto}>
          <Ionicons name="camera-outline" size={20} color={COLORS.primary} />
          <Text style={styles.photoBtnText}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
          <Ionicons name="image-outline" size={20} color={COLORS.primary} />
          <Text style={styles.photoBtnText}>Gallery</Text>
        </TouchableOpacity>
      </View>
      {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} /> : null}

      <Text style={styles.label}>Service Address</Text>
      <TextInput
        style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
        placeholder="Enter full address with landmark"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Preferred Date</Text>
          <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Preferred Time</Text>
          <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder="10:00 AM" />
        </View>
      </View>

      <Text style={styles.label}>Payment Method</Text>
      <View style={{ gap: 8, marginBottom: 16 }}>
        {PAYMENT_METHODS.map((method) => {
          const active = paymentMethod === method;
          return (
            <TouchableOpacity
              key={method}
              style={[styles.methodRow, active && styles.methodActive]}
              onPress={() => setPaymentMethod(method)}
            >
              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={active ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={styles.methodText}>{method}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={styles.securityNote}>
        No card or UPI credentials are stored inside FixItFast. Online payments route through a secure gateway.
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Price Estimate Breakdown</Text>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Service Charge</Text>
          <Text style={styles.lineVal}>₹{priceBreakdown.basePrice}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Inspection Fee</Text>
          <Text style={styles.lineVal}>₹{priceBreakdown.inspectionFee}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Est. Additional Charges</Text>
          <Text style={styles.lineVal}>₹{priceBreakdown.additionalEstimate}</Text>
        </View>
        <View style={[styles.line, styles.totalLine]}>
          <Text style={styles.totalLabel}>Total Estimated</Text>
          <Text style={styles.totalVal}>₹{priceBreakdown.total}</Text>
        </View>
      </View>

      <PrimaryButton title="Confirm Booking" onPress={handleConfirm} loading={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: '#FFF' },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 14,
    backgroundColor: COLORS.surface,
  },
  photoBtnRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: COLORS.primaryLight,
  },
  photoBtnText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 13 },
  preview: { width: '100%', height: 180, borderRadius: 12, marginBottom: 14 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  methodActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  methodText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  securityNote: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 14, fontStyle: 'italic' },
  summaryCard: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 18, ...SHADOWS.card },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  lineLabel: { fontSize: 13, color: COLORS.textSecondary },
  lineVal: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  totalLine: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 6, paddingTop: 8 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  totalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
});
