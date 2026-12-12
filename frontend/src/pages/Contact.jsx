import { useEffect, useState } from 'react';
import { ChevronDown, Mail, MapPin, Shield, Truck } from 'lucide-react';
import { fetchFaqs } from '../services/api';

const FALLBACK_FAQS = [
  {
    id: 'faq-delivery',
    question: 'What are the delivery charges and how do I get free delivery?',
    answer: 'Standard delivery is ₹49 for orders below ₹499. You get FREE delivery when your order subtotal is ₹499 or more.',
  },
  {
    id: 'faq-coupons',
    question: 'What coupon codes or special offers are available?',
    answer: 'You can apply CRAVE10 for 10% off orders of ₹299 or more, or SWEET50 for flat ₹50 off orders of ₹499 or more.',
  },
  {
    id: 'faq-payment',
    question: 'Does CraveCart process real payments?',
    answer: 'No. CraveCart uses a Demo Checkout only. No real card, UPI, or bank payment is collected.',
  },
];

export default function Contact() {
  const [faqs, setFaqs] = useState(FALLBACK_FAQS);
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    fetchFaqs()
      .then((res) => {
        if (Array.isArray(res?.faqs) && res.faqs.length > 0) {
          setFaqs(res.faqs);
        }
      })
      .catch(() => {
        // Keep fallback FAQs if API is offline
      });
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-caramel">
          Support &amp; Policies
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-choco-dark">
          Contact, Delivery &amp; FAQ
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Delivery charges, demo refund policy, privacy notes, and frequently asked questions.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Truck className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Delivery Policy</h2>
          <p className="mt-2 text-sm text-muted">
            Standard delivery is <strong>₹49</strong>. Orders of <strong>₹499+</strong> qualify for{' '}
            <strong>FREE delivery</strong>.
          </p>
        </div>

        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Shield className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Privacy &amp; Refunds</h2>
          <p className="mt-2 text-sm text-muted">
            No login required. Cart, wishlist, and demo orders stay in browser localStorage with zero real charges.
          </p>
        </div>

        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Mail className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Demo Storefront</h2>
          <p className="mt-2 text-sm text-muted">
            Need help? Open CraveCart Assistant from the bottom-right corner anytime.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-choco-mid">
            <MapPin className="h-3.5 w-3.5" />
            Demo Kitchen &bull; India (INR)
          </p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-5 font-display text-2xl font-bold text-choco-dark">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.id || item.question} className="overflow-hidden rounded-2xl border border-borderSoft bg-white">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-choco-dark hover:bg-cream/50"
                >
                  <span className="text-sm sm:text-base">{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-cream-alt px-5 py-4 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
