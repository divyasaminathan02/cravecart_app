import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';

export const STORAGE_KEY = 'cravecart_items_v1';
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_THRESHOLD = 499;

const CartContext = createContext(null);

/**
 * Safely load and migrate existing localStorage cart entries without discarding valid items.
 */
function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);

    // Support standard array format [{ id, quantity }]
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (entry) =>
          entry &&
          typeof entry.id === 'string' &&
          Number.isInteger(entry.quantity) &&
          entry.quantity > 0 &&
          PRODUCTS.some((p) => p.id === entry.id)
      );
    }

    // Safe migration if a legacy object map { [id]: qty } was ever stored
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed)
        .filter(([id, qty]) => Number.isInteger(qty) && qty > 0 && PRODUCTS.some((p) => p.id === id))
        .map(([id, quantity]) => ({ id, quantity }));
    }

    return [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart'); // 'cart' | 'checkout' | 'confirmation'
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg) => setToastMessage(msg);

  const addToCart = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: productId, quantity: 1 }];
    });

    showToast(`Added ${product.name} to cart`);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    showToast('Cart cleared');
  };

  const openDrawer = (view = 'cart') => {
    setDrawerView(view);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  const completeDemoOrder = (customerDetails) => {
    const orderedItems = cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        if (!product) return null;
        return {
          id: product.id,
          name: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          lineTotal: product.price * item.quantity,
        };
      })
      .filter(Boolean);

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const orderId = `CC-${randomNum}`;

    setConfirmedOrder({
      orderId,
      customerName: customerDetails.name,
      customerPhone: customerDetails.phone,
      customerAddress: customerDetails.address,
      total: totals.total,
      items: orderedItems,
    });

    setCart([]);
    setDrawerView('confirmation');
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    return {
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [cart]);

  const value = {
    cart,
    totals,
    isDrawerOpen,
    drawerView,
    confirmedOrder,
    toastMessage,
    setDrawerView,
    openDrawer,
    closeDrawer,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    completeDemoOrder,
    showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
