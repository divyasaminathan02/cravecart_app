import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, Clock, Award } from 'lucide-react';
import Hero from '../components/Hero';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import RecommendationCard from '../components/RecommendationCard';
import { CATEGORY_DETAILS, PRODUCTS } from '../data/products';

export default function Home({ onOpenChatbot }) {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const featuredProducts = PRODUCTS.filter((p) => p.featured);
  const bestsellerProducts = PRODUCTS.filter((p) => p.bestseller);

  return (
    <div>
      <Hero onOpenChatbot={onOpenChatbot} />

      {/* Category Discovery Grid */}
      <section className="border-t border-borderSoft bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel">
                Browse by Craft
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
                Explore Our Categories
              </h2>
            </div>
            <p className="text-sm text-muted">
              Select a category to jump straight to its freshly prepared treats.
            </p>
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

      {/* Featured & Bestsellers */}
      <section className="border-y border-borderSoft bg-cream-alt py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel">
                House Favourites
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
                Featured Creations
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-sm font-semibold text-choco-mid underline decoration-caramel underline-offset-4 hover:text-choco-dark"
            >
              View Full Menu &rarr;
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={setSelectedProduct}
              />
            ))}
          </div>

          <div className="mt-12">
            <h3 className="mb-4 font-display text-2xl font-bold text-choco-dark">
              Customer Bestsellers
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bestsellerProducts.map((product) => (
                <RecommendationCard
                  key={product.id}
                  product={product}
                  label="Bestseller"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Experience Highlights */}
      <section className="bg-cream py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-3">
          <div className="rounded-2xl border border-borderSoft bg-white p-6 shadow-sm">
            <Award className="h-6 w-6 text-caramel" />
            <h3 className="mt-3 font-display text-xl font-bold text-choco-dark">Small-Batch Craft</h3>
            <p className="mt-1.5 text-sm text-muted">
              15 curated treats across Pastries, Chocolates, Cakes, Snacks, and Beverages with transparent INR pricing.
            </p>
          </div>
          <div className="rounded-2xl border border-borderSoft bg-white p-6 shadow-sm">
            <Clock className="h-6 w-6 text-caramel" />
            <h3 className="mt-3 font-display text-xl font-bold text-choco-dark">Clear Delivery Rules</h3>
            <p className="mt-1.5 text-sm text-muted">
              Standard delivery is ₹49 and automatically becomes FREE on orders of ₹499 or more.
            </p>
          </div>
          <div className="rounded-2xl border border-borderSoft bg-white p-6 shadow-sm">
            <ShieldCheck className="h-6 w-6 text-caramel" />
            <h3 className="mt-3 font-display text-xl font-bold text-choco-dark">Safe Demo Checkout</h3>
            <p className="mt-1.5 text-sm text-muted">
              Cart state persists in localStorage with instant validation and a simulated demo order confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Story Preview */}
      <section className="border-t border-borderSoft bg-cream-alt py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border-[6px] border-white shadow-md">
            <img
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80"
              alt="Warm cinnamon brioche rolls on an artisan table"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              About CraveCart (Demo Brand)
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-choco-dark">
              Minimal Luxury Meets Honest Hospitality
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              CraveCart is a demonstration artisan bakery and chocolatier storefront designed around calm, unhurried browsing. Explore our ingredient philosophy, craftsmanship, and transparent demo policies.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="rounded-full bg-choco px-6 py-2.5 text-sm font-semibold text-cream transition hover:bg-choco-dark"
              >
                Read Our Story
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-choco px-6 py-2.5 text-sm font-semibold text-choco transition hover:bg-white"
              >
                Delivery &amp; FAQ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Entry Point */}
      <section className="border-t border-borderSoft bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-borderSoft bg-white p-8 shadow-sm md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-caramel">
                <Sparkles className="h-3.5 w-3.5" />
                Grounded RAG Assistant
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-choco-dark">
                Have Questions? Ask CraveCart AI
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Query our verified knowledge base for product ingredients, INR pricing, category details, delivery charges, and demo checkout steps—with source citations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenChatbot}
                className="rounded-full bg-choco px-6 py-3 text-sm font-semibold text-cream transition hover:bg-choco-dark"
              >
                Open Quick Chat
              </button>
              <Link
                to="/ai-chat"
                className="rounded-full border border-borderSoft bg-cream px-6 py-3 text-sm font-semibold text-choco transition hover:border-caramel"
              >
                Full AI Page
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
