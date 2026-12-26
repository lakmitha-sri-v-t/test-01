import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { StatusBadge } from '../components/CommonUI';
import { COLORS, SHADOWS, STATUS_COLORS } from '../theme/colors';

export default function HomeScreen({ navigation }) {
  const { profile } = useAuth();
  const { services, bookings, offers, unreadCount } = useAppData();
  const [search, setSearch] = useState('');

  const filteredServices = services.filter((s) =>
    s.name.toLowerCase().includes(search.trim().toLowerCase()) ||
    s.description.toLowerCase().includes(search.trim().toLowerCase())
  );

  const recentBookings = bookings.slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Hello, {profile?.name?.split(' ')[0] || 'there'} 👋</Text>
          <Text style={styles.subtitle}>What needs fixing today?</Text>
        </View>
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          {unreadCount > 0 && (
            <View style={styles.notifDot}>
              <Text style={styles.notifDotText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search plumbing, electrical, AC repair..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <Text style={styles.sectionTitle}>Special Offers</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        {offers.map((offer) => (
          <View key={offer.id} style={[styles.offerCard, { backgroundColor: offer.color }]}>
            <Text style={styles.offerBadge}>{offer.badge}</Text>
            <Text style={styles.offerTitle}>{offer.title}</Text>
            <Text style={styles.offerSub}>{offer.subtitle}</Text>
          </View>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Service Categories</Text>
      <View style={styles.grid}>
        {filteredServices.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={styles.catCard}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('ServiceDetail', { service: cat })}
          >
            <View style={[styles.catIconWrap, { backgroundColor: cat.bg }]}>
              <Ionicons name={cat.icon} size={26} color={cat.color} />
            </View>
            <Text style={styles.catName}>{cat.name}</Text>
            <Text style={styles.catPrice}>From ₹{cat.basePrice}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={COLORS.accent} />
              <Text style={styles.ratingText}>{cat.rating} ({cat.reviewCount})</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Recent Bookings</Text>
        <TouchableOpacity onPress={() => navigation.navigate('BookingsTab')}>
          <Text style={styles.seeAll}>View All</Text>
        </TouchableOpacity>
      </View>

      {recentBookings.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="calendar-outline" size={32} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No bookings yet. Pick a service above to get started!</Text>
        </View>
      ) : (
        recentBookings.map((b) => (
          <TouchableOpacity
            key={b.id}
            style={styles.bookingCard}
            onPress={() => navigation.navigate('BookingTracking', { bookingId: b.id })}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.bookingService}>{b.serviceName}</Text>
              <Text style={styles.bookingMeta}>{b.id} • {b.date} at {b.time}</Text>
              <Text style={styles.bookingTech}>Tech: {b.technicianName}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <StatusBadge status={b.status} styleMap={STATUS_COLORS} />
              <Text style={styles.bookingTotal}>₹{b.totalAmount}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  notifDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notifDotText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  seeAll: { color: COLORS.primary, fontWeight: '700', fontSize: 13, marginBottom: 12 },
  offerCard: { width: 250, borderRadius: 16, padding: 16, marginRight: 12 },
  offerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  offerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  offerSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  catCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  catIconWrap: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  catName: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  catPrice: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ratingText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.card,
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  bookingCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  bookingService: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  bookingMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  bookingTech: { fontSize: 12, color: COLORS.primary, marginTop: 4, fontWeight: '600' },
  bookingTotal: { fontSize: 15, fontWeight: '800', color: COLORS.text },
});
