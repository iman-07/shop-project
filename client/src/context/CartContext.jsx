import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      setFavoriteIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const [cartRes, favRes] = await Promise.all([api.get("/cart"), api.get("/favorites")]);
      setItems(cartRes.data.items);
      setFavoriteIds(new Set(favRes.data.items.map((p) => p.id)));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addToCart(productId, quantity = 1) {
    const { data } = await api.post(`/cart/${productId}`, { quantity });
    setItems(data.items);
  }

  async function setQuantity(productId, quantity) {
    const { data } = await api.put(`/cart/${productId}`, { quantity });
    setItems(data.items);
  }

  async function removeFromCart(productId) {
    const { data } = await api.delete(`/cart/${productId}`);
    setItems(data.items);
  }

  async function clearCart() {
    const { data } = await api.delete("/cart");
    setItems(data.items);
  }

  async function toggleFavorite(productId) {
    if (favoriteIds.has(productId)) {
      await api.delete(`/favorites/${productId}`);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    } else {
      await api.post(`/favorites/${productId}`);
      setFavoriteIds((prev) => new Set(prev).add(productId));
    }
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        total,
        count,
        favoriteIds,
        addToCart,
        setQuantity,
        removeFromCart,
        clearCart,
        toggleFavorite,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart должен использоваться внутри CartProvider");
  return ctx;
}
