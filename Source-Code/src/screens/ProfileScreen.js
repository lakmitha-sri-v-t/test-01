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
import { PrimaryButton } from '../components/CommonUI';
import { COLORS, SHADOWS } from '../theme/colors';

export default function ProfileScreen({ navigation }) {
  const { profile, updateUserProfile, logout, isAdmin } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [email] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [saving, setSaving] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Needed', 'Please allow photo library access to update your profile image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length) {
      setPhotoURL(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile({ name, phone, address, photoURL });
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatarSection}>
        <TouchableOpacity onPress={pickImage} style={styles.avatarWrap}>
          {photoURL ? (
            <Image source={{ uri: photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={44} color={COLORS.primary} />
            </View>
          )}
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>
        <Text style={styles.displayName}>{profile?.name || 'Customer'}</Text>
        <Text style={styles.roleBadge}>{isAdmin ? 'Administrator' : 'Verified Customer'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={[styles.input, styles.disabledInput]} value={email} editable={false} />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={[styles.input, { height: 76, textAlignVertical: 'top' }]}
          value={address}
          onChangeText={setAddress}
          multiline
          placeholder="House no., street, city, pincode"
        />

        <PrimaryButton title="Save Changes" onPress={handleSave} loading={saving} />
      </View>

      <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('Warranty')}>
        <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.primary} />
        <Text style={styles.menuText}>Warranties & Digital Receipts</Text>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>

      {isAdmin && (
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('AdminDashboard')}>
          <Ionicons name="settings-outline" size={22} color={COLORS.primary} />
          <Text style={styles.menuText}>Admin Dashboard</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      )}

      <PrimaryButton
        title="Logout"
        variant="outline"
        onPress={logout}
        style={{ marginTop: 12, borderColor: COLORS.danger }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatarWrap: { position: 'relative' },
  avatar: { width: 92, height: 92, borderRadius: 46 },
  avatarPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  displayName: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 10 },
  roleBadge: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  disabledInput: { color: COLORS.textSecondary, backgroundColor: '#F1F5F9' },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    gap: 12,
    ...SHADOWS.card,
  },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
});
