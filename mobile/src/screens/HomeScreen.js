import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ProductCard } from '../components/ProductCard';
import { Chip, StateView } from '../components/ui';
import { productApi } from '../api/storeApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, shadow, spacing } from '../theme';
const SORTS = [
  { key: 'default', label: 'Mới nhất', icon: 'sparkles-outline' },
  { key: 'price_asc', label: 'Giá thấp', icon: 'arrow-up-outline' },
  { key: 'price_desc', label: 'Giá cao', icon: 'arrow-down-outline' },
  { key: 'rating_desc', label: 'Đánh giá', icon: 'star-outline' },
];

const PAGE_SIZE = 10;

export default function HomeScreen({ navigation }) {
  const { user, isAuthenticated } = useAuth();
  const { addItem, quantityOf, itemCount, busyProductId } = useCart();
  const { width } = useWindowDimensions();

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [sort, setSort] = useState('default');
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [toast, setToast] = useState(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  const columnWidth = useMemo(() => (width - spacing.lg * 2 - spacing.md) / 2, [width]);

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
      try {
        if (mode === 'replace') setLoading(true);
        else if (mode === 'refresh') setRefreshing(true);
        else setLoadingMore(true);
        setError('');

        const data = await productApi.list({ q: query, categoryId, sort, page: targetPage, size: PAGE_SIZE });
        setItems((prev) => (mode === 'append' ? [...prev, ...(data.items ?? [])] : data.items ?? []));
        setPage(targetPage);
        setTotal(data.totalElements ?? 0);
      } catch (err) {
        setError(err.message);
        if (mode !== 'append') setItems([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [query, categoryId, sort],
  );

  useEffect(() => {
    fetchPage(0, 'replace');
  }, [fetchPage]);

  const onAdd = async (product) => {
    if (!isAuthenticated) {
      showToast('Anh/chị đăng nhập để lưu giỏ hàng nhé', 'warning');
      navigation.navigate('Login');
      return;
    }
    const res = await addItem(product, 1);
    if (res.ok) showToast(`Đã thêm “${product.name}” vào giỏ`);
    else showToast(res.message, 'danger');
  };

  const keyExtractor = useCallback((item) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }) => (
      <View style={{ width: columnWidth }}>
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
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>
            Xin chào, {isAuthenticated ? user.fullName.split(' ').slice(-1)[0] : 'bạn'} 👋
          </Text>
          <Text style={styles.slogan}>GMJ Store — điện tử & phụ kiện chính hãng</Text>
        </View>
        <Pressable style={styles.cartBtn} onPress={() => navigation.navigate('Cart')}>
          <Ionicons name="cart-outline" size={22} color={colors.text} />
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount > 9 ? '9+' : itemCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          style={styles.searchInput}
          value={input}
          onChangeText={(v) => {
            setInput(v);
            setQuery(v);
          }}
          placeholder="Tìm iPhone, tai nghe, laptop..."
          placeholderTextColor={colors.textFaint}
          returnKeyType="search"
        />
        {input ? (
          <Pressable onPress={() => { setInput(''); setQuery(''); }}>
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
                count={c.id === null ? total : c.productCount}
                active={(categoryId ?? null) === (c.id ?? null)}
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
        <Text style={styles.countText}>
          {loading ? 'Đang tải...' : `${items.length}/${total} sản phẩm`}
        </Text>
      </View>
    </View>
  );

  if (loading && items.length === 0) {
    return (
      <View style={styles.screen}>
        {header}
        <StateView icon="hourglass-outline" title="Đang tải danh sách sản phẩm" />
      </View>
    );
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.screen}>
        {header}
        <StateView
          icon="wifi"
          tone="danger"
          title="Không tải được sản phẩm"
          message={error}
          actionLabel="Thử lại"
          actionIcon="refresh"
          onAction={() => fetchPage(0, 'replace')}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        key={`grid-${columnWidth}`}
        numColumns={2}
        columnWrapperStyle={{ gap: spacing.md }}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <StateView
            icon="search"
            title="Không tìm thấy sản phẩm"
            message="Thử đổi từ khoá hoặc bỏ filter danh mục anh/chị nhé."
            actionLabel="Xoá bộ lọc"
            actionIcon="refresh"
            onAction={() => {
              setInput('');
              setQuery('');
              setCategoryId(null);
              setSort('default');
            }}
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : items.length > 0 && items.length >= total ? (
            <Text style={styles.endText}>— Hết danh sách —</Text>
          ) : null
        }
        onEndThreshold={160}
        onEndReached={() => {
          if (loading || loadingMore) return;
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { gap: spacing.md, paddingTop: spacing.xl },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  greeting: { fontSize: 20, fontWeight: '800', color: colors.text },
  slogan: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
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
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: colors.text },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginLeft: 2 },
  countRow: { paddingHorizontal: 2 },
  countText: { fontSize: 12, color: colors.textFaint, fontWeight: '600' },
  footerLoading: { paddingVertical: spacing.lg },
  endText: { textAlign: 'center', color: colors.textFaint, fontSize: 12, marginTop: spacing.lg },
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
