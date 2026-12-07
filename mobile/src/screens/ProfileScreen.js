import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/Button';
import { API_BASE_URL } from '../api/client';
import { productApi } from '../api/storeApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, shadow, spacing } from '../theme';

function InfoRow({ icon, label, value, tone }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={17} color={colors.primary} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, tone === 'danger' && { color: colors.danger }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { itemCount, totalAmount } = useCart();
  const [productCount, setProductCount] = useState('—');

  useEffect(() => {
    productApi
      .list({ size: 1 })
      .then((r) => setProductCount(String(r.totalElements ?? 0)))
      .catch(() => setProductCount('—'));
  }, []);

  const initial = (user?.fullName ?? '?').trim().charAt(0).toUpperCase();

  const onLogout = () => {
    Alert.alert('Đăng xuất', 'Anh/chị muốn đăng xuất khỏi thiết bị này?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          // RootNavigator tự reset về màn Login khi user = null
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user?.fullName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{itemCount}</Text>
          <Text style={styles.statLabel}>Mặt hàng trong giỏ</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{totalAmount ? `${(totalAmount / 1000000).toFixed(1)}tr` : '0'}</Text>
          <Text style={styles.statLabel}>Giá trị giỏ (đ)</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{productCount}</Text>
          <Text style={styles.statLabel}>SP đang bán</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tài khoản</Text>
        <InfoRow icon="person-outline" label="Họ tên" value={user?.fullName} />
        <InfoRow icon="mail-outline" label="Email" value={user?.email} />
        <InfoRow
          icon="calendar-outline"
          label="Tham gia"
          value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : '—'}
        />
        <InfoRow icon="key-outline" label="User ID" value={`#${user?.id}`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Khác</Text>
        <InfoRow icon="cart-outline" label="Xem giỏ hàng" value="›" />
        <InfoRow icon="server-outline" label="Backend" value={API_BASE_URL} />
      </View>

      <Button label="Đi tới giỏ hàng" variant="secondary" onPress={() => navigation.navigate('Cart')} />
      <Button label="Đăng xuất" variant="dangerSoft" onPress={onLogout} icon={<Ionicons name="log-out-outline" size={18} color={colors.danger} />} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  hero: { alignItems: 'center', gap: 4, paddingVertical: spacing.md },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  avatarText: { fontSize: 30, fontWeight: '900', color: colors.primary },
  name: { fontSize: 19, fontWeight: '800', color: colors.text },
  email: { fontSize: 13, color: colors.textMuted },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 17, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: colors.border },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 12, fontWeight: '800', color: colors.textMuted, marginBottom: spacing.xs, letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 9 },
  rowIcon: { width: 26 },
  rowLabel: { fontSize: 13, color: colors.textMuted, flex: 1 },
  rowValue: { fontSize: 13, fontWeight: '600', color: colors.text, flexShrink: 1, maxWidth: '55%' },
});
