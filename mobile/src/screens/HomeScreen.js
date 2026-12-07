import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  ImageBackground,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '../components/ProductCard';
import { Chip, StateView } from '../components/ui';
import { productApi } from '../api/storeApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, shadow, spacing } from '../theme';
const SORTS = [
  { key: 'default', label: 'Đề xuất', icon: 'sparkles-outline' },
  { key: 'price_asc', label: 'Giá thấp', icon: 'arrow-up-outline' },
  { key: 'price_desc', label: 'Giá cao', icon: 'arrow-down-outline' },
  { key: 'rating_desc', label: 'Đánh giá', icon: 'star-outline' },
];

const PAGE_SIZE = 10;
const MAX_CONTENT_WIDTH = 760;

export default function HomeScreen({ navigation }) {
  const { isAuthenticated } = useAuth();
  const { addItem, quantityOf, itemCount, busyProductId } = useCart();
  const { width } = useWindowDimensions();

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [sort, setSort] = useState('default');
  const [query, setQuery] = useState('');

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  const [toast, setToast] = useState(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  const columnWidth = (Math.min(width, MAX_CONTENT_WIDTH) - spacing.lg * 2 - spacing.md) / 2;

  const showToast = useCallback(
    (message, tone = 'success') => {
      setToast({ message, tone });
      Animated.sequence([
        Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.delay(1600),
        Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start(() => setToast(null));
    },
    [toastOpacity],
  );

  useEffect(() => {
    productApi
      .categories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const fetchPage = useCallback(
    async (targetPage, mode = 'replace') => {
      const request = ++latestRequest.current;
      try {
        if (mode === 'replace') setLoading(true);
        else if (mode === 'refresh') setRefreshing(true);
        else setLoadingMore(true);
        setError('');

        const data = await productApi.list({ q: query, categoryId, sort, page: targetPage, size: PAGE_SIZE });
        if (request !== latestRequest.current) return;
        setItems((prev) => (mode === 'append' ? [...prev, ...(data.items ?? [])] : data.items ?? []));
        setPage(targetPage);
        setTotal(data.totalElements ?? 0);
      } catch (err) {
        if (request !== latestRequest.current) return;
        setError(err.message);
        if (mode !== 'append') setItems([]);
      } finally {
        if (request === latestRequest.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [query, categoryId, sort],
  );

  useEffect(() => {
    fetchPage(0, 'replace');
  }, [fetchPage]);

  const onAdd = useCallback(async (product) => {
    if (!isAuthenticated) {
      showToast('Đăng nhập để lưu giỏ hàng', 'warning');
      navigation.navigate('Login');
      return;
    }
    const res = await addItem(product, 1);
    if (res.ok) showToast(`Đã thêm “${product.name}” vào giỏ`);
    else showToast(res.message, 'danger');
  }, [addItem, isAuthenticated, navigation, showToast]);

  const keyExtractor = useCallback((item) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }) => (
      <View style={[styles.productCell, { width: columnWidth }]}>
        <ProductCard
          product={item}
          onPress={() => navigation.navigate('ProductDetail', { id: item.id })}
          onAdd={() => onAdd(item)}
          adding={busyProductId === item.id}
          inCart={quantityOf(item.id)}
        />
      </View>
    ),
    [columnWidth, navigation, onAdd, busyProductId, quantityOf],
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Ionicons name="flash" size={20} color={colors.accent} />
          </View>
          <Text style={styles.brandName}>GMJ SPORT</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mở giỏ hàng"
          style={styles.cartBtn}
          onPress={() => navigation.navigate('Cart')}
        >
          <Ionicons name="cart-outline" size={22} color={colors.text} />
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount > 9 ? '9+' : itemCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ImageBackground
        source={require('../../assets/sport-hero.jpg')}
        style={styles.hero}
        resizeMode="cover"
      >
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" style={styles.heroTitle}>Đồ thể thao nam</Text>
          <Text style={styles.heroSubtitle}>Chạy bộ · Gym · Bóng đá</Text>
        </View>
      </ImageBackground>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          accessibilityLabel="Tìm sản phẩm"
          placeholder="Tìm áo tập, giày chạy, phụ kiện…"
          placeholderTextColor={colors.textFaint}
          returnKeyType="search"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Xóa từ khóa" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textFaint} />
          </Pressable>
        ) : null}
      </View>

      {categories.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ id: null, name: 'Tất cả', icon: 'grid-outline' }, ...categories]}
            keyExtractor={(c) => String(c.id)}
            renderItem={({ item: c }) => (
              <Chip
                label={c.name}
                icon={c.icon}
                count={c.productCount}
                active={categoryId === c.id}
                onPress={() => setCategoryId(c.id)}
              />
            )}
            contentContainerStyle={{ paddingHorizontal: 1 }}
          />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sắp xếp</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SORTS}
          keyExtractor={(s) => s.key}
          renderItem={({ item: s }) => (
            <Chip label={s.label} icon={s.icon} active={sort === s.key} onPress={() => setSort(s.key)} />
          )}
        />
      </View>

      <View style={styles.countRow}>
        <Text accessibilityRole="header" style={styles.catalogueTitle}>Sản phẩm</Text>
        {!loading && !error ? <Text style={styles.countText}>{total} sản phẩm</Text> : null}
      </View>
    </View>
  );

  let emptyState;
  if (loading) {
    emptyState = <StateView icon="hourglass-outline" title="Đang tải danh sách sản phẩm" />;
  } else if (error) {
    emptyState = (
      <StateView
        icon="wifi"
        tone="danger"
        title="Không tải được sản phẩm"
        message={error}
        actionLabel="Thử lại"
        actionIcon="refresh"
        onAction={() => fetchPage(0, 'replace')}
      />
    );
  } else {
    emptyState = (
      <StateView
        icon="search"
        title="Không tìm thấy sản phẩm"
        message="Thử từ khóa khác hoặc chọn một danh mục khác."
        actionLabel="Xóa bộ lọc"
        actionIcon="refresh"
        onAction={() => {
          setQuery('');
          setCategoryId(null);
          setSort('default');
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <FlatList
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyState}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null
        }
        onEndReachedThreshold={0.35}
        onEndReached={() => {
          if (loading || loadingMore || refreshing || error) return;
          if (items.length >= total) return;
          fetchPage(page + 1, 'append');
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchPage(0, 'refresh')} tintColor={colors.primary} />
        }
      />

      {toast ? (
        <Animated.View style={[styles.toast, toast.tone === 'danger' && styles.toastDanger, toast.tone === 'warning' && styles.toastWarning, { opacity: toastOpacity }]}>
          <Ionicons
            name={toast.tone === 'danger' ? 'alert-circle' : toast.tone === 'warning' ? 'information-circle' : 'checkmark-circle'}
            size={18}
            color={colors.white}
          />
          <Text style={styles.toastText} numberOfLines={2}>
            {toast.message}
          </Text>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', padding: spacing.lg, paddingBottom: spacing.xl },
  columns: { gap: spacing.md },
  productCell: { marginBottom: spacing.md },
  header: { gap: spacing.lg, paddingBottom: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandMark: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.dark,
  },
  brandName: { fontSize: 20, fontWeight: '900', letterSpacing: 1, color: colors.text },
  hero: {
    minHeight: 164,
    aspectRatio: 2.1,
    backgroundColor: colors.dark,
    borderRadius: radius.lg,
    overflow: 'hidden',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  heroCopy: { width: '58%', gap: spacing.sm },
  heroTitle: { color: colors.white, fontSize: 31, lineHeight: 35, fontWeight: '900', fontStyle: 'italic' },
  heroSubtitle: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: colors.text },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.text },
  countRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  catalogueTitle: { fontSize: 22, fontWeight: '900', color: colors.text },
  countText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  footerLoading: { paddingVertical: spacing.lg },
  toast: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.success,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  toastDanger: { backgroundColor: colors.danger },
  toastWarning: { backgroundColor: colors.warning },
  toastText: { flex: 1, color: colors.white, fontSize: 13, fontWeight: '600' },
});
