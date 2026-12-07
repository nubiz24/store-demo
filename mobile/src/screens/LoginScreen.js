import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button, AlertBox } from '../components/Button';
import { Field } from '../components/Field';
import { API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors, radius, spacing } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('demo@shopgmj.com');
  const [password, setPassword] = useState('123456');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Anh/chị nhập email nhé';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Email chưa đúng định dạng';
    if (!password) next.password = 'Anh/chị nhập mật khẩu nhé';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async () => {
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setFormError(err.message);
      if (err.fieldErrors?.email) setErrors({ email: err.fieldErrors.email });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Ionicons name="storefront" size={30} color={colors.white} />
          </View>
          <Text style={styles.brand}>GMJ Store</Text>
          <Text style={styles.tagline}>Mua sắm online, giao hàng tận nơi</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Đăng nhập</Text>
          <Text style={styles.subtitle}>Chào mừng anh/chị quay lại!</Text>

          <AlertBox message={formError} />

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="ban@email.com"
            icon="mail-outline"
            keyboardType="email-address"
            autoComplete="email"
            error={errors.email}
          />
          <Field
            label="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••"
            icon="lock-closed-outline"
            secure
            autoComplete="password"
            error={errors.password}
            onSubmitEditing={onSubmit}
          />

          <Button label="Đăng nhập" onPress={onSubmit} loading={loading} size="lg" />

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>hoặc</Text>
            <View style={styles.divider} />
          </View>

          <Button
            label="Tạo tài khoản mới"
            variant="secondary"
            onPress={() => navigation.navigate('Register')}
            icon={<Ionicons name="person-add-outline" size={18} color={colors.primaryDark} />}
          />
        </View>

        <Pressable style={styles.guestWrap} onPress={() => navigation.navigate('Main')}>
          <Text style={styles.guestLink}>
            Xem sản phẩm không cần đăng nhập <Ionicons name="chevron-forward" size={12} color={colors.primary} />
          </Text>
        </Pressable>

        <View style={styles.apiPill}>
          <Ionicons name="server-outline" size={12} color={colors.textMuted} />
          <Text style={styles.apiText}>{API_BASE_URL}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  hero: { alignItems: 'center', gap: 6 },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  brand: { fontSize: 24, fontWeight: '900', color: colors.text, letterSpacing: 0.4 },
  tagline: { fontSize: 13, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: -spacing.sm },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontSize: 12, color: colors.textFaint },
  guestWrap: { alignItems: 'center', paddingVertical: spacing.sm },
  guestLink: { fontSize: 13, fontWeight: '600', color: colors.primary },
  apiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    alignSelf: 'center',
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  apiText: { fontSize: 11, color: colors.textMuted, fontWeight: '500' },
});
