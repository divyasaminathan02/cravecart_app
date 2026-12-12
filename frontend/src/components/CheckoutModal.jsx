import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { formatINR } from '../data/products';
import { useCart } from '../context/CartContext';

export default function CheckoutModal() {
  const {
    cart,
    totals,
    drawerView,
    confirmedOrder,
    setDrawerView,
    closeDrawer,
    completeDemoOrder,
    showToast,
  } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState({ name: '', phone: '', address: '' });

  const validate = () => {
    const nextErrors = { name: '', phone: '', address: '' };
    let valid = true;

    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
      valid = false;
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      nextErrors.phone = 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).';
      valid = false;
    }

    if (address.trim().length < 10) {
      nextErrors.address = 'Please enter a complete delivery address (at least 10 characters).';
      valid = false;
    }

    setErrors(nextErrors);
    return valid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your cart is empty. Add items before checking out.');
      setDrawerView('cart');
      return;
    }
    if (!validate()) return;

    completeDemoOrder({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });

    setName('');
    setPhone('');
    setAddress('');
  };

  if (drawerView === 'confirmation' && confirmedOrder) {
    return (
      <div className="rounded-2xl border border-borderSoft bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef7f2] text-[#2a6f4e]">
          <Check className="h-7 w-7" />
        </div>
        <h3 className="font-display text-2xl font-bold text-choco-dark">Demo Order Confirmed!</h3>
        <p className="mt-1.5 text-sm text-muted">
          Thank you for trying CraveCart. Your simulated order has been generated.
        </p>

        <div className="my-5 rounded-xl border border-dashed border-caramel bg-cream px-4 py-3">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
            Demo Order ID
          </span>
          <strong className="text-xl tracking-wider text-choco">{confirmedOrder.orderId}</strong>
        </div>

        <div className="mb-5 space-y-1.5 rounded-xl bg-cream p-4 text-left text-xs text-choco-dark">
          <p><strong>Customer:</strong> {confirmedOrder.customerName}</p>
          <p><strong>Phone:</strong> {confirmedOrder.customerPhone}</p>
          <p><strong>Delivery Address:</strong> {confirmedOrder.customerAddress}</p>
          <p><strong>Total (Demo):</strong> {formatINR(confirmedOrder.total)}</p>
          <ul className="mt-2 space-y-1 border-t border-borderSoft pt-2 text-muted">
            {confirmedOrder.items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>{item.quantity} &times; {item.name}</span>
                <strong className="text-choco-dark">{formatINR(item.lineTotal)}</strong>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => {
            setDrawerView('cart');
            closeDrawer();
          }}
          className="w-full rounded-full bg-choco py-3 text-sm font-semibold text-cream transition hover:bg-choco-dark"
        >
          Start New Order
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="mb-4 rounded-xl border border-[#ebd1a0] bg-[#fff6e6] px-4 py-3 text-xs text-[#6f4b12]" role="note">
        <strong>Demo Checkout Only</strong> &mdash; No real payment or backend order is processed.
      </div>

      <button
        type="button"
        onClick={() => setDrawerView('cart')}
        className="mb-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-choco-mid hover:text-choco-dark hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </button>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="customer-name" className="mb-1 block text-xs font-bold text-choco-dark">
            Full Name <span className="text-[#b9382c]">*</span>
          </label>
          <input
            id="customer-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            placeholder="e.g., Aarav Sharma"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
              errors.name
                ? 'border-[#b9382c] bg-[#fdf1ef]'
                : 'border-borderSoft bg-white focus:border-choco'
            }`}
          />
          {errors.name && <p className="mt-1 text-xs font-semibold text-[#b9382c]">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="customer-phone" className="mb-1 block text-xs font-bold text-choco-dark">
            Phone Number <span className="text-[#b9382c]">*</span>
          </label>
          <input
            id="customer-phone"
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
            }}
            placeholder="10-digit mobile number"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
              errors.phone
                ? 'border-[#b9382c] bg-[#fdf1ef]'
                : 'border-borderSoft bg-white focus:border-choco'
            }`}
          />
          {errors.phone && <p className="mt-1 text-xs font-semibold text-[#b9382c]">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="customer-address" className="mb-1 block text-xs font-bold text-choco-dark">
            Delivery Address <span className="text-[#b9382c]">*</span>
          </label>
          <textarea
            id="customer-address"
            rows={3}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
            }}
            placeholder="House/Flat No., Street, Landmark, City"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
              errors.address
                ? 'border-[#b9382c] bg-[#fdf1ef]'
                : 'border-borderSoft bg-white focus:border-choco'
            }`}
          />
          {errors.address && (
            <p className="mt-1 text-xs font-semibold text-[#b9382c]">{errors.address}</p>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl bg-cream-alt px-4 py-3 text-sm">
          <span>Order Total (Demo)</span>
          <strong className="text-base text-choco-dark">{formatINR(totals.total)}</strong>
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-choco py-3 text-sm font-semibold text-cream transition hover:bg-choco-dark"
        >
          Place Demo Order
        </button>
      </form>
    </div>
  );
}
