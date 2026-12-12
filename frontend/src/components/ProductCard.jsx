import { Heart, Info, Minus, Plus } from 'lucide-react';
import { FALLBACK_IMAGE, formatINR } from '../data/products';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onOpenDetails }) {
  const { addToCart, updateQuantity, getItemQuantity, wishlist, toggleWishlist } = useCart();
  const qty = getItemQuantity(product.id);
  const isWishlisted = wishlist.includes(product.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[16/11] overflow-hidden bg-cream-alt">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onClick={() => onOpenDetails(product)}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-bold text-choco-dark shadow-sm">
          {product.category}
        </span>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
            isWishlisted ? 'bg-choco text-cream' : 'bg-white/95 text-choco-mid hover:text-choco-dark'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onOpenDetails(product)}
            className="cursor-pointer font-display text-xl font-bold text-choco-dark transition hover:text-choco-mid"
          >
            {product.name}
          </h3>
          {product.newArrival && (
            <span className="shrink-0 rounded-full bg-[#fff3e6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#b8631a]">
              New
            </span>
          )}
        </div>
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

            {qty > 0 ? (
              <div className="inline-flex items-center rounded-full bg-choco px-1.5 py-1 text-cream">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, -1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-choco-dark"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[22px] text-center text-xs font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-choco-dark"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product.id)}
                className="rounded-full bg-choco px-4 py-1.5 text-xs font-semibold text-cream transition hover:bg-choco-dark"
              >
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
