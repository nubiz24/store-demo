import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/Button';
import { ProductRow } from '../components/ProductCard';
import { Chip, LoadingView, QuantityStepper, StateView } from '../components/ui';
import { productApi } from '../api/storeApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, shadow, spacing } from '../theme';
import { formatRating, formatStock, formatVnd } from '../utils/format';

export default function ProductDetailScreen({ route, navigation }) {
  const id = route?.params?.id;
  const { isAuthenticated } = useAuth();
  const { addItem, cart, updateQuantity, busyProductId } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const detail = await productApi.detail(id);
      setProduct(detail);
      const others = await productApi.list({ categoryId: detail.category?.id, size: 5, sort: 'default' });
      setRelated((others.items ?? []).filter((p) => p.id !== detail.id).slice(0, 4));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const cartItem = (cart.items ?? []).find((i) => i.productId === id);

  const onAdd = async () => {
    setMessage('');
    if (!isAuthenticated) {
      setMessage('Anh/chị đăng nhập để lưu giỏ hàng nhé');
      return;
    }
    const res = await addItem(product, qty);
    if (res.ok) {
      setMessage('');
      navigation.navigate('Cart');
    } else {
      setMessage(res.message);
    }
  };

  const onUpdateInCart = async (nextQty) => {
    const res = await updateQuantity(cartItem.id, nextQty);
    if (!res.ok) setMessage(res.message);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <LoadingView label="Đang tải sản phẩm..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <StateView
          icon="wifi"
          tone="danger"
          title="Không tải được sản phẩm"
          message={error}
          actionLabel="Thử lại"
          actionIcon="refresh"
          onAction={load}
        />
      </View>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
          <Pressable style={styles.iconBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
          <Pressable
            style={[styles.iconBtn, styles.iconBtnRight]}
            onPress={() => Share.share({ message: `${product.name} — ${formatVnd(product.price)}` })}
          >
            <Ionicons name="share-social-outline" size={19} color={colors.text} />
          </Pressable>
          {product.badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{product.badge}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.info}>
          <Chip label={product.category?.name} active={false} />
          <Text style={styles.name}>{product.name}</Text>
          {product.subtitle ? <Text style={styles.subtitle}>{product.subtitle}</Text> : null}

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={14} color={colors.star} />
              <Text style={styles.metaText}>{formatRating(product.rating)}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons
                name={outOfStock ? 'close-circle' : 'checkmark-circle'}
                size={14}
                color={outOfStock ? colors.danger : colors.success}
              />
              <Text style={[styles.metaText, { color: outOfStock ? colors.danger : colors.textMuted }]}>
                {formatStock(product.stock)}
              </Text>
            </View>
          </View>

          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>Giá bán</Text>
            <Text style={styles.price}>{formatVnd(product.price)}</Text>
            <Text style={styles.priceNote}>Đã gồm VAT, miễn phí vận chuyển đơn từ 2 triệu</Text>
          </View>

          {cartItem ? (
            <View style={styles.inCartBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inCartTitle}>
                  <Ionicons name="cart" size={13} color={colors.primaryDark} /> Đang có trong giỏ: {cartItem.quantity}
                </Text>
                <Text style={styles.inCartNote}>Chỉnh số lượng ngay tại đây hoặc trong giỏ hàng</Text>
              </View>
              <QuantityStepper value={cartItem.quantity} onChange={onUpdateInCart} max={product.stock} size="sm" />
            </View>
          ) : null}

          <View style={styles.qtyRow}>
            <Text style={styles.qtyLabel}>Số lượng</Text>
            <QuantityStepper value={qty} onChange={setQty} max={Math.max(product.stock, 1)} disabled={outOfStock} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mô tả chi tiết</Text>
            <Text style={styles.description}>{product.description || 'Chưa có mô tả cho sản phẩm này.'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chính sách</Text>
            {[
              { icon: 'shield-checkmark-outline', text: 'Bảo hành chính hãng 12 tháng' },
              { icon: 'refresh-outline', text: 'Đổi trả trong 7 ngày nếu lỗi nhà sản xuất' },
              { icon: 'cube-outline', text: 'Miễn phí vận chuyển nội thành HN & TP.HCM' },
            ].map((f) => (
              <View key={f.text} style={styles.featureRow}>
                <Ionicons name={f.icon} size={17} color={colors.primary} />
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          {related.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sản phẩm cùng danh mục</Text>
              <View style={{ gap: spacing.sm }}>
                {related.map((p) => (
                  <ProductRow
                    key={p.id}
                    product={p}
                    onPress={() => navigation.push('ProductDetail', { id: p.id })}
                    right={<Ionicons name="chevron-forward" size={18} color={colors.textFaint} />}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.ctaBar}>
        {message ? (
          <Text style={styles.ctaMessage} numberOfLines={2}>
            {message}
          </Text>
        ) : null}
        <View style={styles.ctaRow}>
          <Button
            label="Giỏ hàng"
            variant="ghost"
            onPress={() => navigation.navigate('Cart')}
            icon={<Ionicons name="cart-outline" size={19} color={colors.text} />}
            style={{ flex: 0, paddingHorizontal: spacing.lg }}
          />
          <Button
            label={outOfStock ? 'Hết hàng' : `Thêm vào giỏ · ${formatVnd(product.price * qty)}`}
            onPress={onAdd}
            disabled={outOfStock}
            loading={busyProductId === product.id}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  container: { paddingBottom: 120 },
  imageWrap: { position: 'relative', backgroundColor: colors.surfaceAlt },
  image: { width: '100%', height: 340 },
  iconBtn: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  iconBtnRight: { left: 'auto', right: spacing.lg },
  badge: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.lg,
    backgroundColor: colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  info: { padding: spacing.lg, gap: spacing.md },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: -6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  metaDivider: { width: 1, height: 14, backgroundColor: colors.border },
  priceCard: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: 2,
  },
  priceLabel: { fontSize: 12, fontWeight: '600', color: colors.primaryDark },
  price: { fontSize: 26, fontWeight: '900', color: colors.primaryDark },
  priceNote: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  inCartBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.successSoft,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  inCartTitle: { fontSize: 13, fontWeight: '700', color: colors.success },
  inCartNote: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  description: { fontSize: 14, lineHeight: 22, color: colors.textMuted },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  featureText: { fontSize: 13, color: colors.textMuted, flex: 1 },
  ctaBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: 6,
  },
  ctaMessage: { fontSize: 12, color: colors.danger, fontWeight: '600' },
  ctaRow: { flexDirection: 'row', gap: spacing.md },
});
