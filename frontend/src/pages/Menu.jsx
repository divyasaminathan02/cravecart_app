import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import ProductGrid from '../components/ProductGrid';
import ProductDetailModal from '../components/ProductDetailModal';
import FlashCard from '../components/FlashCard';

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const [activeCategory, setActiveCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setActiveCategory(paramCat);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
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

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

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
          Showing {filteredProducts.length}{' '}
          {activeCategory === 'All' ? 'items' : activeCategory}
        </p>
      </div>

      {/* Search, Category Filters & Sorting */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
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

      <ProductGrid products={filteredProducts} onOpenDetails={setSelectedProduct} />

      {/* Quick-Reference FlashCards */}
      <section className="mt-16 border-t border-borderSoft pt-12">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-caramel">
            Quick Highlights
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-choco-dark">
            Tasting &amp; Ingredient Flashcards
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {PRODUCTS.filter((p) => p.bestseller).slice(0, 3).map((product) => (
            <FlashCard
              key={product.id}
              product={product}
              onOpenDetails={setSelectedProduct}
            />
          ))}
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
