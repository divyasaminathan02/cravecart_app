import { useEffect } from 'react';
import { X } from 'lucide-react';
import { FALLBACK_IMAGE, formatINR } from '../data/products';
import { useCart } from '../context/CartContext';

export default function ProductDetailModal({ product, onClose }) {
  const { addToCart } = useCart();

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-choco-dark/55 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-borderSoft bg-cream p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-borderSoft bg-white text-choco-dark transition hover:bg-cream-alt"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-cream-alt">
            <img
              src={product.image}
              alt={product.name}
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-caramel">
              {product.category}
            </span>
            <h2 id="modal-product-title" className="mt-1 font-display text-2xl font-bold text-choco-dark">
              {product.name}
            </h2>
            <p className="mt-1.5 text-xl font-bold text-choco">{formatINR(product.price)}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{product.description}</p>

            {product.highlights?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {product.highlights.map((hl) => (
                  <span
                    key={hl}
                    className="rounded-full border border-borderSoft bg-white px-3 py-1 text-xs font-semibold text-choco-mid"
                  >
                    {hl}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 rounded-xl border border-borderSoft bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-choco-dark">
                Available Ingredient Information
              </h3>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {product.ingredients.map((ing) => (
                  <li
                    key={ing}
                    className="rounded-full bg-cream-alt px-2.5 py-1 text-xs font-medium text-choco-mid"
                  >
                    {ing}
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[11px] text-muted">
                Demonstration catalogue data. Guests with severe allergies should not rely on demo summaries.
              </p>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product.id)}
              className="mt-6 w-full rounded-full bg-choco py-3 text-sm font-semibold text-cream shadow-sm transition hover:bg-choco-dark"
            >
              Add to Cart &mdash; {formatINR(product.price)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
