import { useState } from 'react';
import { ChevronDown, Mail, MapPin, Shield, Truck } from 'lucide-react';

const FAQS = [
  {
    q: 'What are the delivery charges and free delivery limit?',
    a: 'Standard delivery is ₹49 for orders with a subtotal below ₹499. Orders with a subtotal of ₹499 or more qualify for FREE delivery.',
  },
  {
    q: 'Does my cart stay saved if I refresh the page?',
    a: 'Yes. Your cart is automatically persisted in your browser using localStorage under the cravecart_items_v1 key.',
  },
  {
    q: 'Are real payments or real food deliveries processed?',
    a: 'No. CraveCart is a demonstration storefront. Demo Checkout validates your details locally and generates a simulated order ID (e.g., CC-123456) without charging any card or UPI account.',
  },
  {
    q: 'Where can I check ingredient information?',
    a: 'Click Details (or the product image/title) on any item to view its Product Detail Modal with available ingredient information, or ask CraveCart AI.',
  },
];

export default function Contact() {
  const [openIdx, setOpenIdx] = useState(0);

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
          Everything you need to know about CraveCart&apos;s demonstration ordering flow, delivery calculations, and privacy practices.
        </p>
      </div>

      {/* Delivery, Contact & Privacy Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Truck className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Delivery Information</h2>
          <p className="mt-2 text-sm text-muted">
            Standard delivery fee: <strong>₹49</strong>. Orders of <strong>₹499 or above</strong> receive <strong>FREE delivery</strong>. Fresh dispatch is listed as 30 minutes in the demo.
          </p>
        </div>

        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Shield className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Privacy Information</h2>
          <p className="mt-2 text-sm text-muted">
            No login or registration is required. Cart items stay in your browser&apos;s localStorage. Demo checkout details are not persisted to any external database.
          </p>
        </div>

        <div className="rounded-2xl border border-borderSoft bg-white p-6">
          <Mail className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-xl font-bold text-choco-dark">Demo Contact</h2>
          <p className="mt-2 text-sm text-muted">
            CraveCart Demonstration Storefront. Questions about the menu or policies can be answered anytime via the CraveCart AI assistant.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-choco-mid">
            <MapPin className="h-3.5 w-3.5" />
            Demo Kitchen &bull; India (INR)
          </p>
        </div>
      </div>

      {/* FAQ Accordion */}
      <section className="mt-12">
        <h2 className="mb-5 font-display text-2xl font-bold text-choco-dark">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-borderSoft bg-white">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-choco-dark hover:bg-cream/50"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-cream-alt px-5 py-4 text-sm leading-relaxed text-muted">
                    {item.a}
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
