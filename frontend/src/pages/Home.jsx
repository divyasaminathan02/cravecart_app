import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Tag, Mail } from 'lucide-react';
import Hero from '../components/Hero';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import { CATEGORY_DETAILS, OFFERS, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';

const REVIEWS = [
  { name: 'Ananya R.', item: 'Butter Croissant', text: 'Flaky layers and warm cultured butter flavour—feels straight out of a Parisian patisserie.' },
  { name: 'Rohan K.', item: 'Signature Chocolate Truffle Cake', text: 'Rich 70% ganache without being overly sweet. Unlocked free delivery automatically too.' },
  { name: 'Meera S.', item: 'Iced Caramel Cold Brew', text: 'Smooth 18-hour cold brew with just the right touch of salted caramel.' },
];

export default function Home({ onOpenChatbot }) {
  const navigate = useNavigate();
  const { showToast, recordViewed } = useCart();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleOpenDetails = (product) => {
    recordViewed(product.id);
    setSelectedProduct(product);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      showToast('Please enter a valid email address.');
      return;
    }
    showToast('Subscribed to CraveCart demo updates!');
    setNewsletterEmail('');
  };

  const popularProducts = PRODUCTS.filter((p) => p.popular).slice(0, 3);
  const bestsellers = PRODUCTS.filter((p) => p.bestseller);
  const newArrivals = PRODUCTS.filter((p) => p.newArrival).slice(0, 3);

  return (
    <div>
      <Hero onOpenChatbot={onOpenChatbot} />

      {/* Featured Food Collections */}
      <section className="border-t border-borderSoft bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel">
                Featured Collections
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
                Browse by Category
              </h2>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-choco-mid underline decoration-caramel underline-offset-4">
              Explore Full Menu &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORY_DETAILS.map((cat) => (
              <CategoryCard
                key={cat.name}
                category={cat}
                count={PRODUCTS.filter((p) => p.category === cat.name).length}
                onSelect={(name) => navigate(`/menu?category=${encodeURIComponent(name)}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="border-y border-borderSoft bg-cream-alt py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel">
                Most Loved
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
                Best Sellers
              </h2>
            </div>
            <Link to="/menu?sort=popular" className="text-sm font-semibold text-choco-mid underline decoration-caramel underline-offset-4">
              Sort by Popularity &rarr;
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} onOpenDetails={handleOpenDetails} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes & New Arrivals */}
      <section className="bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              Freshly Baked
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
              Popular Dishes &amp; New Arrivals
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...popularProducts, ...newArrivals]
              .filter((p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx)
              .slice(0, 6)
              .map((product) => (
                <ProductCard key={product.id} product={product} onOpenDetails={handleOpenDetails} />
              ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="border-y border-borderSoft bg-cream-alt py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel">
                Special Offers
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
                Save on Your Cravings
              </h2>
            </div>
            <Link to="/offers" className="text-sm font-semibold text-choco-mid underline decoration-caramel underline-offset-4">
              View All Offers &rarr;
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {OFFERS.map((offer) => (
              <div key={offer.code} className="flex flex-col justify-between rounded-2xl border border-borderSoft bg-white p-6 shadow-sm">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff3e6] px-3 py-1 text-xs font-bold text-[#b8631a]">
                    <Tag className="h-3.5 w-3.5" />
                    Code: {offer.code}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-choco-dark">{offer.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{offer.description}</p>
                </div>
                <Link
                  to="/offers"
                  className="mt-5 inline-block self-start rounded-full bg-choco px-5 py-2 text-xs font-semibold text-cream hover:bg-choco-dark"
                >
                  Use Offer
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              Demo Showcase Reviews
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
              What Guests Love
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <article key={rev.name} className="rounded-2xl border border-borderSoft bg-white p-6 shadow-sm">
                <div className="mb-3 flex gap-1 text-caramel">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted">&ldquo;{rev.text}&rdquo;</p>
                <div className="mt-4 border-t border-cream-alt pt-3 text-xs">
                  <strong className="text-choco-dark">{rev.name}</strong>
                  <span className="text-muted"> &bull; {rev.item}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="border-t border-borderSoft bg-cream-alt py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Mail className="mx-auto h-7 w-7 text-caramel" />
          <h2 className="mt-3 font-display text-3xl font-bold text-choco-dark">
            Fresh-Out-of-the-Oven Updates
          </h2>
          <p className="mt-2 text-sm text-muted">
            Join our demo newsletter for seasonal menu highlights and coupon alerts.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Newsletter email address"
              className="flex-1 rounded-full border border-borderSoft bg-white px-5 py-3 text-sm outline-none focus:border-choco"
            />
            <button
              type="submit"
              className="rounded-full bg-choco px-6 py-3 text-sm font-semibold text-cream transition hover:bg-choco-dark"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
