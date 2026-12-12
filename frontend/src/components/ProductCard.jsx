import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { FALLBACK_IMAGE, formatINR } from '../data/products';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onOpenDetails }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetails(product);
          }
        }}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[16/11] cursor-pointer overflow-hidden bg-cream-alt"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-bold text-choco-dark shadow-sm">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3
          onClick={() => onOpenDetails(product)}
          className="cursor-pointer font-display text-xl font-bold text-choco-dark transition hover:text-choco-mid"
        >
          {product.name}
        </h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{product.description}</p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream-alt pt-3.5">
          <span className="text-lg font-bold text-choco">{formatINR(product.price)}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="inline-flex items-center gap-1 rounded-full border border-borderSoft px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-choco-mid hover:text-choco-dark"
            >
              <Info className="h-3.5 w-3.5" />
              Details
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold text-cream transition ${
                justAdded ? 'bg-[#2A6F4E]' : 'bg-choco hover:bg-choco-dark'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                'Add to Cart'
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
