import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppData } from '../context/AppDataContext';
import { PrimaryButton } from '../components/CommonUI';
import { COLORS, SHADOWS } from '../theme/colors';

export default function ReviewScreen({ route, navigation }) {
  const { booking } = route.params;
  const { addReview } = useAppData();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await addReview({
        bookingId: booking.id,
        technicianId: booking.technicianId,
        technicianName: booking.technicianName,
        serviceName: booking.serviceName,
        rating,
        comment: comment.trim() || 'Great service!',
      });
      Alert.alert('Thank You!', 'Your rating and feedback have been submitted.', [
        { text: 'Done', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Rate {booking.technicianName}</Text>
        <Text style={styles.sub}>{booking.serviceName} • {booking.id}</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Ionicons
                name={star <= rating ? 'star' : 'star-outline'}
                size={38}
                color={COLORS.accent}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Share your experience..."
          value={comment}
          onChangeText={setComment}
          multiline
        />

        <PrimaryButton title="Submit Review" onPress={handleSubmit} loading={saving} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, justifyContent: 'center' },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 22, ...SHADOWS.card },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  sub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 20 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },
});
