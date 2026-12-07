import React, { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { productImageSource } from '../api/storeApi';
import { Button, AlertBox } from '../components/Button';
import { LoadingView, QuantityStepper, StateView } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, shadow, spacing } from '../theme';
import { formatVnd } from '../utils/format';

const FREE_SHIPPING_THRESHOLD = 2000000;
const SHIPPING_FEE = 30000;

export default function CartScreen({ navigation }) {
  const { isAuthenticated, user } = useAuth();
  const { items, totalAmount, loading, refresh, updateQuantity, removeItem, clearCart } = useCart();
  const [notice, setNotice] = useState('');

  const shipping = totalAmount >= FREE_SHIPPING_THRESHOLD || totalAmount === 0 ? 0 : SHIPPING_FEE;
  const grandTotal = totalAmount + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - totalAmount);

  const onRemove = useCallback(
    (item) => {
      Alert.alert('Xoá sản phẩm', `Bỏ “${item.name}” khỏi giỏ hàng?`, [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: async () => {
            const res = await removeItem(item.id);
            if (!res.ok) setNotice(res.message);
          },
        },
      ]);
    },
    [removeItem],
  );

  const onClear = useCallback(() => {
    Alert.alert('Xoá toàn bộ giỏ', 'Xoá hết sản phẩm trong giỏ?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá tất cả',
        style: 'destructive',
        onPress: async () => {
          const res = await clearCart();
          if (!res.ok) setNotice(res.message);
        },
      },
    ]);
  }, [clearCart]);

  if (!isAuthenticated) {
    return (
      <View style={styles.screen}>
        <StateView
          icon="lock-closed-outline"
          title="Anh/chị chưa đăng nhập"
          message="Giỏ hàng được lưu theo tài khoản, anh/chị đăng nhập để tiếp tục nhé."
          actionLabel="Đăng nhập"
          actionIcon="log-in-outline"
          onAction={() => navigation.navigate('Login')}
        />
      </View>
    );
  }

  if (loading && items.length === 0) {
    return (
      <View style={styles.screen}>
        <LoadingView label="Đang tải giỏ hàng..." />
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Giỏ hàng</Text>
        </View>
        <StateView
          icon="cart"
          title="Giỏ hàng đang trống"
          message="Thêm một vài sản phẩm yêu thích để bắt đầu mua sắm anh/chị nhé."
          actionLabel="Xem sản phẩm"
          actionIcon="home"
          onAction={() => navigation.navigate('Home')}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Text style={styles.title}>Giỏ hàng</Text>
          <Text style={styles.count}>{items.length} mặt hàng</Text>
          <Pressable onPress={onClear} hitSlop={8} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
            <Text style={styles.clearText}>Xoá tất cả</Text>
          </Pressable>
        </View>

        <AlertBox message={notice} />

        {remainingForFree > 0 ? (
          <View style={styles.shippingTip}>
            <Ionicons name="car-outline" size={16} color={colors.primaryDark} />
            <Text style={styles.shippingTipText}>
              Mua thêm {formatVnd(remainingForFree)} để được <Text style={{ fontWeight: '800' }}>miễn phí vận chuyển</Text>
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, (totalAmount / FREE_SHIPPING_THRESHOLD) * 100)}%` },
                ]}
              />
            </View>
          </View>
        ) : null}

        {items.map((item) => (
          <View key={item.id} style={styles.item}>
            <Pressable onPress={() => navigation.navigate('ProductDetail', { id: item.productId })}>
              <Image source={productImageSource(item.imageUrl)} style={styles.itemImage} resizeMode="cover" />
            </Pressable>
            <View style={styles.itemBody}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>{formatVnd(item.price)}</Text>
              {item.stock <= 0 ? (
                <Text style={styles.stockWarn}>Sản phẩm hiện không có sẵn</Text>
              ) : item.quantity >= item.stock ? (
                <Text style={styles.stockWarn}>Đã đạt tối đa kho ({item.stock})</Text>
              ) : null}
              <View style={styles.itemActions}>
                <QuantityStepper
                  value={item.quantity}
                  max={item.stock}
                  disabled={item.stock <= 0}
                  size="sm"
                  onChange={(q) => updateQuantity(item.id, q)}
                />
                <Pressable onPress={() => onRemove(item)} hitSlop={8} style={styles.removeBtn}>
                  <Ionicons name="close" size={16} color={colors.danger} />
                  <Text style={styles.removeText}>Xoá</Text>
                </Pressable>
              </View>
            </View>
            <Text style={styles.lineTotal}>{formatVnd(item.lineTotal)}</Text>
          </View>
        ))}

        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Tạm tính</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tạm tính ({items.length} mặt hàng)</Text>
            <Text style={styles.summaryValue}>{formatVnd(totalAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
            <Text style={[styles.summaryValue, shipping === 0 && { color: colors.success }]}>
              {shipping === 0 ? 'Miễn phí' : formatVnd(shipping)}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Tổng cộng</Text>
            <Text style={styles.totalValue}>{formatVnd(grandTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.checkoutBar}>
        <View>
          <Text style={styles.checkoutLabel}>Tổng thanh toán</Text>
          <Text style={styles.checkoutTotal}>{formatVnd(grandTotal)}</Text>
        </View>
        <Button
          label={`Đặt hàng · ${user.fullName.split(' ').slice(-1)[0]}`}
          onPress={() => Alert.alert('Demo', 'Chức năng đặt hàng/checkout sẽ làm ở sprint tiếp theo 🙂')}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: 120, gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  count: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  clearBtn: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  shippingTip: {
    backgroundColor: colors.primarySoft,
    padding: spacing.md,
    borderRadius: radius.lg,
    gap: 6,
  },
  shippingTipText: { fontSize: 12, color: colors.primaryDark, fontWeight: '600', flexShrink: 1 },
  progressTrack: { height: 5, borderRadius: radius.pill, backgroundColor: colors.primaryTint, overflow: 'hidden' },
  progressFill: { height: 5, borderRadius: radius.pill, backgroundColor: colors.primary },
  item: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  itemImage: { width: 74, height: 74, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  itemBody: { flex: 1, gap: 3 },
  itemName: { fontSize: 14, fontWeight: '700', color: colors.text },
  itemPrice: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  stockWarn: { fontSize: 11, color: colors.warning, fontWeight: '600' },
  itemActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 4 },
  removeBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  removeText: { fontSize: 12, color: colors.danger, fontWeight: '600' },
  lineTotal: { fontSize: 14, fontWeight: '800', color: colors.text, alignSelf: 'flex-start' },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 13, color: colors.textMuted },
  summaryValue: { fontSize: 13, fontWeight: '700', color: colors.text },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    alignItems: 'center',
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  totalValue: { fontSize: 19, fontWeight: '900', color: colors.primary },
  checkoutBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  checkoutLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  checkoutTotal: { fontSize: 19, fontWeight: '900', color: colors.text },
});
