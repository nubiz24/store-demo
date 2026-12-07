import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing } from '../theme';

/** Ô nhập liệu có label + thông báo lỗi theo field */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secure = false,
  keyboardType,
  autoCapitalize = 'none',
  autoComplete = 'off',
  icon,
  multiline = false,
  onSubmitEditing,
}) {
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, !!error && styles.inputRowError]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textFaint} style={styles.icon} /> : null}
        <TextInput
          style={[styles.input, secure && styles.inputWithTrailing, multiline && styles.inputMultiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={false}
          onSubmitEditing={onSubmitEditing}
          multiline={multiline}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((v) => !v)} hitSlop={10} style={styles.trailing}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={19} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.errorText}>
          <Ionicons name="alert-circle" size={12} color={colors.danger} /> {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  inputRowError: { borderColor: colors.danger, backgroundColor: colors.dangerSoft + '33' },
  icon: { marginRight: 6 },
  input: { flex: 1, paddingVertical: 13, fontSize: 15, color: colors.text },
  inputMultiline: { minHeight: 90, textAlignVertical: 'top' },
  inputWithTrailing: { paddingRight: 0 },
  trailing: { paddingHorizontal: 6, paddingVertical: 10 },
  errorText: { fontSize: 12, color: colors.danger, fontWeight: '500' },
});
