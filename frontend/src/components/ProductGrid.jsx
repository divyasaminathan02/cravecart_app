import ProductCard from './ProductCard';

export default function ProductGrid({ products, onOpenDetails }) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-borderSoft bg-white p-10 text-center">
        <p className="font-display text-xl font-bold text-choco-dark">No matching treats found</p>
        <p className="mt-1 text-sm text-muted">Try clearing your search or selecting another category.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onOpenDetails={onOpenDetails} />
      ))}
    </div>
  );
}
