import { Link } from 'react-router-dom';
import { Tag, Truck } from 'lucide-react';
import { OFFERS } from '../data/products';
import { useCart } from '../context/CartContext';

export default function Offers() {
  const { applyCoupon, openDrawer, totals, showToast } = useCart();

  const handleUseOffer = (offer) => {
    if (totals.subtotal === 0) {
      showToast(`Add items worth ₹${offer.minSubtotal}+ to use ${offer.code}`);
      return;
    }
    const res = applyCoupon(offer.code);
    if (res.ok) {
      openDrawer('cart');
    } else {
      showToast(res.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-caramel">
          Deals &amp; Coupons
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-choco-dark">
          CraveCart Special Offers
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Apply any demo coupon code below directly in your cart to see instant INR discount calculations.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {OFFERS.map((offer) => (
          <div key={offer.code} className="flex flex-col justify-between rounded-3xl border border-borderSoft bg-white p-7 shadow-sm">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff3e6] px-3 py-1 text-xs font-bold text-[#b8631a]">
                <Tag className="h-3.5 w-3.5" />
                {offer.code}
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-choco-dark">{offer.title}</h2>
              <p className="mt-2 text-sm text-muted">{offer.description}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleUseOffer(offer)}
                className="rounded-full bg-choco px-5 py-2.5 text-xs font-semibold text-cream hover:bg-choco-dark"
              >
                Apply {offer.code}
              </button>
              <Link
                to="/menu"
                className="rounded-full border border-borderSoft px-5 py-2.5 text-xs font-semibold text-choco-dark hover:bg-cream-alt"
              >
                Browse Menu
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-start gap-4 rounded-2xl border border-borderSoft bg-cream-alt p-6">
        <Truck className="mt-0.5 h-6 w-6 shrink-0 text-caramel" />
        <div>
          <h3 className="font-display text-lg font-bold text-choco-dark">
            Free Delivery on Orders ₹499+
          </h3>
          <p className="mt-1 text-sm text-muted">
            Orders below ₹499 carry a flat ₹49 delivery charge. Reach ₹499 subtotal and delivery automatically becomes FREE.
          </p>
        </div>
      </div>
    </div>
  );
}
