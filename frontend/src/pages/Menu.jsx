import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import ProductDetailModal from '../components/ProductDetailModal';
import FlashCard from '../components/FlashCard';
import { useCart } from '../context/CartContext';

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { recentlyViewed, recordViewed } = useCart();

  const initialCat = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'default';

  const [activeCategory, setActiveCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setActiveCategory(paramCat);
    }
    const paramSearch = searchParams.get('search');
    if (paramSearch !== null) {
      setSearchQuery(paramSearch);
    }
    const paramSort = searchParams.get('sort');
    if (paramSort) {
      setSortBy(paramSort);
    }
  }, [searchParams]);

  const handleOpenDetails = (product) => {
    recordViewed(product.id);
    setSelectedProduct(product);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('search', value);
    else next.delete('search');
    setSearchParams(next, { replace: true });
  };
  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    let list =
      activeCategory === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') {
      return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const recentProducts = recentlyViewed
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-caramel">
            Curated Selection
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-choco-dark">
            Fresh from Our Kitchen
          </h1>
        </div>
        <p className="text-sm font-semibold text-muted" aria-live="polite">
          Showing {filteredProducts.length} {activeCategory === 'All' ? 'items' : activeCategory}
        </p>
      </div>

      <div className="mb-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search pastries, chocolates, ingredients..."
              aria-label="Search menu items"
              className="w-full rounded-full border border-borderSoft bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-choco"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-borderSoft bg-white px-4 py-2.5 text-sm font-semibold text-choco-dark outline-none focus:border-choco"
          >
            <option value="default">Sort: Featured Order</option>
            <option value="popular">Sort: Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter menu by category">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'border-choco bg-choco text-cream shadow-sm'
                    : 'border-borderSoft bg-white text-muted hover:border-choco-mid hover:text-choco-dark'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <ProductGrid products={filteredProducts} onOpenDetails={handleOpenDetails} />

      {recentProducts.length > 0 && (
        <section className="mt-14 border-t border-borderSoft pt-10">
          <h2 className="mb-5 font-display text-2xl font-bold text-choco-dark">
            Recently Viewed
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {recentProducts.map((product) => (
              <FlashCard
                key={product.id}
                product={product}
                onOpenDetails={handleOpenDetails}
              />
            ))}
          </div>
        </section>
      )}

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
