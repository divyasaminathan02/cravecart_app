import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { FALLBACK_IMAGE, PRODUCTS, formatINR } from '../data/products';
import { FREE_DELIVERY_THRESHOLD, useCart } from '../context/CartContext';
import CheckoutModal from './CheckoutModal';

export default function CartDrawer() {
  const {
    cart,
    totals,
    appliedCoupon,
    isDrawerOpen,
    drawerView,
    setDrawerView,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    showToast,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res.message);
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-choco-dark/50 backdrop-blur-[2px]"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className="relative z-10 flex h-[100dvh] w-full max-w-[440px] flex-col bg-cream shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart and demo checkout"
      >
        <div className="flex items-center justify-between border-b border-borderSoft bg-white px-6 py-4">
          <h2 className="font-display text-xl font-bold text-choco-dark">
            {drawerView === 'cart' && 'Your Cart'}
            {drawerView === 'checkout' && 'Demo Checkout'}
            {drawerView === 'confirmation' && 'Order Confirmed'}
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-borderSoft text-choco-dark transition hover:bg-cream-alt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          {drawerView === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="my-auto py-8 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cream-alt text-choco-mid">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-choco-dark">Your cart is empty</h3>
                  <p className="mt-2 text-sm text-muted">
                    Explore our freshly baked pastries, chocolates, cakes, and beverages to get started.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      navigate('/menu');
                    }}
                    className="mt-6 rounded-full bg-choco px-6 py-2.5 text-sm font-semibold text-cream transition hover:bg-choco-dark"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="flex h-full flex-col">
                  <div
                    className={`mb-4 rounded-xl border px-3.5 py-2.5 text-center text-xs font-semibold ${
                      totals.deliveryFee === 0
                        ? 'border-[#b7dec9] bg-[#eef7f2] text-[#2a6f4e]'
                        : 'border-borderSoft bg-cream-alt text-choco-mid'
                    }`}
                  >
                    {totals.deliveryFee === 0
                      ? 'You unlocked FREE delivery on this order!'
                      : `Add ${formatINR(remainingForFree)} more for free delivery`}
                  </div>

                  <ul className="mb-4 flex flex-col gap-3">
                    {cart.map((item) => {
                      const product = PRODUCTS.find((p) => p.id === item.id);
                      if (!product) return null;
                      return (
                        <li
                          key={product.id}
                          className="grid grid-cols-[64px_1fr_auto] items-center gap-3.5 rounded-xl border border-borderSoft bg-white p-3"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={(e) => {
                              if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                            className="h-16 w-16 rounded-lg object-cover"
                          />

                          <div>
                            <h4 className="text-sm font-bold text-choco-dark">{product.name}</h4>
                            <p className="mb-2 text-xs text-muted">{formatINR(product.price)} each</p>
                            <div className="inline-flex items-center rounded-full border border-borderSoft bg-cream">
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, -1)}
                                aria-label={`Decrease quantity of ${product.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-choco-dark hover:bg-cream-alt"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[24px] text-center text-xs font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, 1)}
                                aria-label={`Increase quantity of ${product.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-choco-dark hover:bg-cream-alt"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <span className="text-sm font-bold text-choco">
                              {formatINR(product.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-muted underline hover:text-[#b9382c]"
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Coupon Box */}
                  <div className="mb-4 rounded-xl border border-borderSoft bg-white p-3.5">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon (CRAVE10 / SWEET50)"
                          aria-label="Coupon code"
                          className="w-full rounded-full border border-borderSoft bg-cream py-1.5 pl-8 pr-3 text-xs outline-none focus:border-choco"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-full bg-choco px-4 py-1.5 text-xs font-semibold text-cream hover:bg-choco-dark"
                      >
                        Apply
                      </button>
                    </form>
                    {appliedCoupon && (
                      <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#2a6f4e]">
                        <span>Applied: {appliedCoupon}</span>
                        <button type="button" onClick={removeCoupon} className="underline">
                          Remove
                        </button>
                      </div>
                    )}
                    {couponFeedback && !appliedCoupon && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#b9382c]">{couponFeedback}</p>
                    )}
                  </div>

                  <div className="mt-auto rounded-2xl border border-borderSoft bg-white p-5">
                    <div className="mb-2 flex justify-between text-sm text-muted">
                      <span>Subtotal</span>
                      <span>{formatINR(totals.subtotal)}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="mb-2 flex justify-between text-sm font-semibold text-[#2a6f4e]">
                        <span>Discount ({appliedCoupon})</span>
                        <span>-{formatINR(totals.discount)}</span>
                      </div>
                    )}
                    <div className="mb-3 flex justify-between text-sm text-muted">
                      <span>Delivery Fee</span>
                      <span>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span>
                    </div>
                    <div className="mb-4 flex justify-between border-t border-dashed border-borderSoft pt-3 text-base font-bold text-choco-dark">
                      <span>Total</span>
                      <span>{formatINR(totals.total)}</span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (cart.length === 0) {
                            showToast('Please add at least one item to your cart first.');
                            return;
                          }
                          setDrawerView('checkout');
                        }}
                        className="w-full rounded-full bg-choco py-3 text-sm font-semibold text-cream transition hover:bg-choco-dark"
                      >
                        Proceed to Demo Checkout
                      </button>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="w-full rounded-full border border-borderSoft py-2.5 text-sm font-semibold text-muted transition hover:border-[#e4b8b3] hover:bg-[#fdf1ef] hover:text-[#b9382c]"
                      >
                        Clear Cart
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {(drawerView === 'checkout' || drawerView === 'confirmation') && <CheckoutModal />}
        </div>
      </aside>
    </div>
  );
}
