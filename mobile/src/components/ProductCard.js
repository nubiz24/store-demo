import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing } from '../theme';
import { formatCompactVnd, formatRating, formatVnd } from '../utils/format';

const BADGE_COLORS = {
  HOT: { bg: colors.dangerSoft, fg: colors.danger },
  NEW: { bg: colors.successSoft, fg: colors.success },
  SALE: { bg: colors.warningSoft, fg: colors.warning },
};

/** Card sản phẩm trên màn danh sách */
export function ProductCard({ product, onPress, onAdd, adding = false, inCart = 0 }) {
  const badge = BADGE_COLORS[product.badge] ?? null;

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
        {badge ? (
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.fg }]}>{product.badge}</Text>
          </View>
        ) : null}
        {product.stock <= 0 ? (
          <View style={styles.soldOut}>
            <Text style={styles.soldOutText}>Hết hàng</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.category}>{product.category?.name}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        {product.subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {product.subtitle}
          </Text>
        ) : null}

        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color={colors.star} />
          <Text style={styles.rating}>{formatRating(product.rating)}</Text>
          {inCart > 0 ? (
            <View style={styles.inCartChip}>
              <Ionicons name="cart" size={10} color={colors.primaryDark} />
              <Text style={styles.inCartText}>{inCart} trong giỏ</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>{formatVnd(product.price)}</Text>
            <Text style={styles.priceCompact}>~{formatCompactVnd(product.price)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Thêm ${product.name} vào giỏ`}
            onPress={onAdd}
            disabled={adding || product.stock <= 0}
            style={({ pressed }) => [styles.addBtn, pressed && styles.addPressed, (adding || product.stock <= 0) && styles.addDisabled]}
          >
            <Ionicons name={adding ? 'hourglass-outline' : inCart > 0 ? 'checkmark' : 'add'} size={20} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

/** Item dạng danh sách ngang (dùng cho gợi ý, giỏ hàng) */
export function ProductRow({ product, onPress, right }) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <Image source={{ uri: product.imageUrl }} style={styles.rowImage} resizeMode="cover" />
      <View style={styles.rowBody}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.category}>{product.category?.name}</Text>
        <Text style={styles.price}>{formatVnd(product.price)}</Text>
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
    width: '100%',
  },
  pressed: { opacity: 0.92 },
  imageWrap: { position: 'relative', backgroundColor: colors.surfaceAlt },
  image: { width: '100%', aspectRatio: 1.35 },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  soldOut: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.overlay,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  soldOutText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  body: { padding: spacing.md, gap: 4 },
  category: { fontSize: 11, fontWeight: '600', color: colors.primary },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 12, color: colors.textMuted },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  rating: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  inCartChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 'auto',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  inCartText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  price: { fontSize: 16, fontWeight: '800', color: colors.text },
  priceCompact: { fontSize: 11, color: colors.textFaint },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPressed: { opacity: 0.8 },
  addDisabled: { backgroundColor: colors.textFaint },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    ...shadow.card,
  },
  rowImage: { width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  rowBody: { flex: 1, gap: 2 },
});
