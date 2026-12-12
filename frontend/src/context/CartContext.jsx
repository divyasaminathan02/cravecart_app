import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { OFFERS, PRODUCTS } from '../data/products';

export const STORAGE_KEY = 'cravecart_items_v1';
export const WISHLIST_KEY = 'cravecart_wishlist_v1';
export const ORDERS_KEY = 'cravecart_orders_v1';
export const RECENT_KEY = 'cravecart_recent_v1';
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_THRESHOLD = 499;

const CartContext = createContext(null);

function safeLoadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadInitialCart() {
  const parsed = safeLoadJSON(STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (entry) =>
      entry &&
      typeof entry.id === 'string' &&
      Number.isInteger(entry.quantity) &&
      entry.quantity > 0 &&
      PRODUCTS.some((p) => p.id === entry.id)
  );
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);
  const [wishlist, setWishlist] = useState(() => {
    const saved = safeLoadJSON(WISHLIST_KEY, []);
    return Array.isArray(saved) ? saved.filter((id) => PRODUCTS.some((p) => p.id === id)) : [];
  });
  const [orderHistory, setOrderHistory] = useState(() => {
    const saved = safeLoadJSON(ORDERS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const saved = safeLoadJSON(RECENT_KEY, []);
    return Array.isArray(saved) ? saved.filter((id) => PRODUCTS.some((p) => p.id === id)) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('cart');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
  }, [cart]);

  useEffect(() => {
    try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);

  useEffect(() => {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orderHistory)); } catch {}
  }, [orderHistory]);

  useEffect(() => {
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed)); } catch {}
  }, [recentlyViewed]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const t = setTimeout(() => setToastMessage(''), 2400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const showToast = (msg) => setToastMessage(msg);

  const getItemQuantity = (productId) =>
    cart.find((item) => item.id === productId)?.quantity || 0;

  const addToCart = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === productId);
      if (existing) {
        return prev.map((i) => (i.id === productId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { id: productId, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon('');
    showToast('Cart cleared');
  };

  const toggleWishlist = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`);
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const recordViewed = (productId) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    const offer = OFFERS.find((o) => o.code === appliedCoupon);
    let discount = 0;
    if (offer && subtotal >= offer.minSubtotal) {
      discount =
        offer.type === 'percent'
          ? Math.round((subtotal * offer.value) / 100)
          : offer.value;
    }

    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    const total = Math.max(0, subtotal - discount + deliveryFee);

    return {
      subtotal,
      discount,
      deliveryFee,
      total,
      totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [cart, appliedCoupon]);

  const applyCoupon = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Enter a coupon code.' };
    const offer = OFFERS.find((o) => o.code === code);
    if (!offer) return { ok: false, message: `Invalid coupon code "${code}". Try CRAVE10 or SWEET50.` };
    if (totals.subtotal < offer.minSubtotal) {
      return {
        ok: false,
        message: `${code} requires a minimum subtotal of ₹${offer.minSubtotal}.`,
      };
    }
    setAppliedCoupon(code);
    showToast(`Coupon ${code} applied!`);
    return { ok: true, message: `Coupon ${code} applied.` };
  };

  const removeCoupon = () => {
    setAppliedCoupon('');
    showToast('Coupon removed');
  };

  const openDrawer = (view = 'cart') => {
    setDrawerView(view);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => setIsDrawerOpen(false);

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

    const orderId = `CC-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      orderId,
      createdAt: new Date().toISOString(),
      status: 'Demo Confirmed (Preparing)',
      customerName: customerDetails.name,
      customerPhone: customerDetails.phone,
      customerAddress: customerDetails.address,
      coupon: appliedCoupon || null,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      items: orderedItems,
    };

    setConfirmedOrder(newOrder);
    setOrderHistory((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedCoupon('');
    setDrawerView('confirmation');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        orderHistory,
        recentlyViewed,
        appliedCoupon,
        totals,
        isDrawerOpen,
        drawerView,
        confirmedOrder,
        toastMessage,
        getItemQuantity,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        recordViewed,
        applyCoupon,
        removeCoupon,
        setDrawerView,
        openDrawer,
        closeDrawer,
        completeDemoOrder,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
