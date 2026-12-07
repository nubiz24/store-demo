import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AlertBox, Button } from '../components/Button';
import { Field } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { colors, radius, spacing } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Anh/chị nhập họ tên nhé';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Email chưa đúng định dạng';
    if (form.password.length < 6) next.password = 'Mật khẩu tối thiểu 6 ký tự';
    if (form.confirm !== form.password) next.confirm = 'Mật khẩu nhập lại chưa khớp';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async () => {
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (err) {
      setFormError(err.message);
      if (err.fieldErrors && Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Đăng ký tài khoản</Text>
        </View>

        <Text style={styles.lead}>
          Chỉ mất 30 giây. Có tài khoản, anh/chị lưu được giỏ hàng và xem trạng thái đơn.
        </Text>

        <View style={styles.card}>
          <AlertBox message={formError} />

          <Field
            label="Họ và tên"
            value={form.fullName}
            onChangeText={set('fullName')}
            placeholder="Nguyễn Văn A"
            icon="person-outline"
            autoCapitalize="words"
            error={errors.fullName}
          />
          <Field
            label="Email"
            value={form.email}
            onChangeText={set('email')}
            placeholder="ban@email.com"
            icon="mail-outline"
            keyboardType="email-address"
            error={errors.email}
          />
          <Field
            label="Mật khẩu"
            value={form.password}
            onChangeText={set('password')}
            placeholder="Tối thiểu 6 ký tự"
            icon="lock-closed-outline"
            secure
            error={errors.password}
          />
          <Field
            label="Nhập lại mật khẩu"
            value={form.confirm}
            onChangeText={set('confirm')}
            placeholder="••••••"
            icon="lock-closed-outline"
            secure
            error={errors.confirm}
            onSubmitEditing={onSubmit}
          />

          <Button label="Tạo tài khoản" onPress={onSubmit} loading={loading} size="lg" />
        </View>

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Đã có tài khoản?</Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.loginLink}> Đăng nhập</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xs },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  lead: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.sm },
  loginText: { fontSize: 13, color: colors.textMuted },
  loginLink: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
