import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { cartApi } from '../api/storeApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY = { items: [], itemCount: 0, totalAmount: 0 };

/** Giỏ hàng nằm server-side, context này chỉ cache lại cho UI. */
export function CartProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [busyProductId, setBusyProductId] = useState(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY);
      return EMPTY;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCart(data ?? EMPTY);
      return data ?? EMPTY;
    } catch {
      return cart;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, cart]);

  useEffect(() => {
    refresh();
  }, [isAuthenticated, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const addItem = useCallback(
    async (product, quantity = 1) => {
      setBusyProductId(product.id);
      try {
        const data = await cartApi.add(product.id, quantity);
        setCart(data ?? EMPTY);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: err?.message || 'Không thêm vào giỏ được' };
      } finally {
        setBusyProductId(null);
      }
    },
    [],
  );

  const updateQuantity = useCallback(async (itemId, quantity) => {
    try {
      const data = await cartApi.update(itemId, quantity);
      setCart(data ?? EMPTY);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || 'Không cập nhật được số lượng' };
    }
  }, []);

  const removeItem = useCallback(async (itemId) => {
    try {
      const data = await cartApi.remove(itemId);
      setCart(data ?? EMPTY);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || 'Không xoá được sản phẩm' };
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await cartApi.clear();
      setCart(EMPTY);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || 'Không xoá giỏ được' };
    }
  }, []);

  const value = useMemo(
    () => ({
      cart,
      items: cart.items ?? [],
      itemCount: cart.itemCount ?? 0,
      totalAmount: Number(cart.totalAmount ?? 0),
      loading,
      busyProductId,
      quantityOf: (productId) =>
        (cart.items ?? []).find((i) => i.productId === productId)?.quantity ?? 0,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [cart, loading, busyProductId, refresh, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart phải nằm trong <CartProvider>');
  return ctx;
}
