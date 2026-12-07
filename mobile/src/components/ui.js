import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../theme';

/** Bộ tăng/giảm số lượng */
export function QuantityStepper({ value, onChange, max = 99, disabled = false, size = 'md' }) {
  const small = size === 'sm';
  const step = (delta) => {
    const next = Math.min(Math.max(1, (value ?? 1) + delta), max);
    if (next !== value) onChange?.(next);
  };

  return (
    <View style={[styles.stepper, small && styles.stepperSm]}>
      <Pressable
        accessibilityLabel="Giảm số lượng"
        onPress={() => step(-1)}
        disabled={disabled || value <= 1}
        style={({ pressed }) => [styles.stepBtn, small && styles.stepBtnSm, pressed && styles.pressed, (disabled || value <= 1) && styles.stepDisabled]}
      >
        <Ionicons name="remove" size={small ? 16 : 18} color={disabled || value <= 1 ? colors.textFaint : colors.primary} />
      </Pressable>
      <Text style={[styles.value, small && styles.valueSm]}>{value}</Text>
      <Pressable
        accessibilityLabel="Tăng số lượng"
        onPress={() => step(1)}
        disabled={disabled || value >= max}
        style={({ pressed }) => [styles.stepBtn, small && styles.stepBtnSm, pressed && styles.pressed, (disabled || value >= max) && styles.stepDisabled]}
      >
        <Ionicons name="add" size={small ? 16 : 18} color={disabled || value >= max ? colors.textFaint : colors.primary} />
      </Pressable>
    </View>
  );
}

const ICON_BY_STATE = {
  empty: 'cube-outline',
  search: 'search-outline',
  cart: 'cart-outline',
  wifi: 'wifi-off-outline',
  user: 'person-circle-outline',
};

/** Màn rỗng / lỗi chung */
export function StateView({
  icon = 'empty',
  title,
  message,
  actionLabel,
  onAction,
  actionIcon,
  tone = 'neutral',
}) {
  const name = ICON_BY_STATE[icon] ?? icon;
  const color = tone === 'danger' ? colors.danger : tone === 'warning' ? colors.warning : colors.primary;
  return (
    <View style={[styles.state, tone !== 'neutral' && { backgroundColor: `${color}0D` }]}>
      <View style={[styles.iconCircle, { backgroundColor: `${color}1A` }]}>
        <Ionicons name={name} size={30} color={color} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      {message ? <Text style={styles.stateMessage}>{message}</Text> : null}
      {actionLabel ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.stateAction, pressed && styles.pressed, { backgroundColor: color }]}
        >
          {actionIcon ? <Ionicons name={actionIcon} size={16} color={colors.white} /> : null}
          <Text style={styles.stateActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function LoadingView({ label = 'Đang tải...' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

/** Chip lọc theo danh mục / sắp xếp */
export function Chip({ label, active = false, onPress, icon, count }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      {icon ? <Ionicons name={icon} size={14} color={active ? colors.white : colors.textMuted} /> : null}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
      {count !== undefined ? (
        <Text style={[styles.chipCount, active && styles.chipCountActive]}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  stepperSm: { borderRadius: radius.sm },
  stepBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  stepBtnSm: { paddingHorizontal: 10, paddingVertical: 6 },
  stepDisabled: { opacity: 0.45 },
  value: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text },
  valueSm: { minWidth: 24, fontSize: 14 },
  state: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  stateTitle: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  stateMessage: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 19, maxWidth: 320 },
  stateAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  stateActionText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  loading: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
  loadingText: { fontSize: 13, color: colors.textMuted },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  chipTextActive: { color: colors.white },
  chipCount: { fontSize: 11, fontWeight: '700', color: colors.textFaint },
  chipCountActive: { color: colors.primaryTint },
  pressed: { opacity: 0.85 },
});
