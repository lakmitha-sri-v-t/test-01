import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppData } from '../context/AppDataContext';
import { PrimaryButton } from '../components/CommonUI';
import { COLORS, SHADOWS } from '../theme/colors';

export default function ServiceDetailScreen({ route, navigation }) {
  const { service } = route.params;
  const { technicians, reviews } = useAppData();

  const matchingTechs = technicians.filter((t) => t.specialization === service.name);
  const serviceReviews = reviews.filter((r) => r.serviceName === service.name);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: service.bg }]}>
        <Ionicons name={service.icon} size={52} color={service.color} />
        <Text style={styles.heroTitle}>{service.name}</Text>
        <Text style={styles.heroDesc}>{service.description}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>₹{service.basePrice}</Text>
          <Text style={styles.statLabel}>Base Charge</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{service.duration}</Text>
          <Text style={styles.statLabel}>Est. Duration</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>★ {service.rating}</Text>
          <Text style={styles.statLabel}>{service.reviewCount} Reviews</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Transparent Price Estimate</Text>
        <View style={styles.priceLine}>
          <Text style={styles.priceLabel}>Service Charge</Text>
          <Text style={styles.priceVal}>₹{service.basePrice}</Text>
        </View>
        <View style={styles.priceLine}>
          <Text style={styles.priceLabel}>Inspection Fee</Text>
          <Text style={styles.priceVal}>₹{service.inspectionFee}</Text>
        </View>
        <View style={styles.priceLine}>
          <Text style={styles.priceLabel}>Est. Additional Parts/Work</Text>
          <Text style={styles.priceVal}>₹{service.additionalEstimate}</Text>
        </View>
        <View style={[styles.priceLine, styles.totalLine]}>
          <Text style={styles.totalLabel}>Estimated Total</Text>
          <Text style={styles.totalVal}>
            ₹{service.basePrice + service.inspectionFee + service.additionalEstimate}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Available Technicians</Text>
      {matchingTechs.map((t) => (
        <View key={t.id} style={styles.techCard}>
          <View style={[styles.techAvatar, { backgroundColor: t.avatarColor }]}>
            <Text style={styles.techInitial}>{t.name.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.techName}>{t.name}</Text>
              {t.verified && <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />}
            </View>
            <Text style={styles.techMeta}>{t.experience} exp • ★ {t.rating} ({t.reviewsCount})</Text>
            <Text style={styles.techAvail}>{t.available ? `Available • ETA ~${t.etaMinutes} min` : 'Busy'}</Text>
          </View>
        </View>
      ))}

      {serviceReviews.length > 0 && (
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Recent Customer Reviews</Text>
          {serviceReviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <Text style={styles.reviewAuthor}>{rev.customerName} • {'★'.repeat(rev.rating)}</Text>
              <Text style={styles.reviewText}>{rev.comment}</Text>
            </View>
          ))}
        </View>
      )}

      <PrimaryButton
        title={`Book ${service.name}`}
        onPress={() => navigation.navigate('Booking', { service })}
        style={{ marginTop: 20 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 40 },
  hero: { borderRadius: 18, padding: 24, alignItems: 'center', marginBottom: 16 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginTop: 10 },
  heroDesc: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 10 },
  statBox: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 12, padding: 12, alignItems: 'center', ...SHADOWS.card },
  statVal: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 16, marginBottom: 18, ...SHADOWS.card },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  priceLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  priceLabel: { fontSize: 14, color: COLORS.textSecondary },
  priceVal: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  totalLine: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 6, paddingTop: 10 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  totalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  techCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    ...SHADOWS.card,
  },
  techAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  techInitial: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  techName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  techMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  techAvail: { fontSize: 12, color: COLORS.success, fontWeight: '600', marginTop: 2 },
  reviewCard: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 12, marginBottom: 8, ...SHADOWS.card },
  reviewAuthor: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  reviewText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
});
