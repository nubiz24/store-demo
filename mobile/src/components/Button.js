import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';

/** Nút bấm dùng chung: primary / secondary / ghost / danger */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  style,
  textStyle,
}) {
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      onPress={blocked ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        styles[size],
        pressed && !blocked && styles.pressed,
        blocked && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.label, styles[`${variant}Label`], size === 'lg' && styles.labelLg, textStyle]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  md: { paddingVertical: 13, minHeight: 48 },
  lg: { paddingVertical: 16, minHeight: 56 },
  sm: { paddingVertical: 9, minHeight: 38, paddingHorizontal: spacing.md, borderRadius: radius.md },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: colors.danger },
  dangerSoft: { backgroundColor: colors.dangerSoft },
  success: { backgroundColor: colors.success },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.5 },
  label: { fontSize: 15, fontWeight: '700' },
  labelLg: { fontSize: 16 },
  primaryLabel: { color: colors.white },
  secondaryLabel: { color: colors.primaryDark },
  ghostLabel: { color: colors.text },
  dangerLabel: { color: colors.white },
  dangerSoftLabel: { color: colors.danger },
  successLabel: { color: colors.white },
});

/** Banner báo lỗi thành công/thất bại trên form */
export function AlertBox({ type = 'error', title, message, style }) {
  if (!message && !title) return null;
  const palette =
    type === 'success'
      ? { bg: colors.successSoft, fg: colors.success }
      : type === 'info'
        ? { bg: colors.primarySoft, fg: colors.primaryDark }
        : { bg: colors.dangerSoft, fg: colors.danger };
  return (
    <View style={[alertStyles.alert, { backgroundColor: palette.bg }, style]}>
      {title ? <Text style={[alertStyles.alertTitle, { color: palette.fg }]}>{title}</Text> : null}
      {message ? <Text style={[alertStyles.alertText, { color: palette.fg }]}>{message}</Text> : null}
    </View>
  );
}

const alertStyles = StyleSheet.create({
  alert: {
    padding: spacing.md,
    borderRadius: radius.md,
    gap: 2,
  },
  alertTitle: { fontSize: 14, fontWeight: '700' },
  alertText: { fontSize: 13, lineHeight: 19 },
});
