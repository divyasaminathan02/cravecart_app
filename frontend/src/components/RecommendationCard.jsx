import { FALLBACK_IMAGE, formatINR } from '../data/products';
import { useCart } from '../context/CartContext';

export default function RecommendationCard({ product, label = 'Recommended' }) {
  const { addToCart } = useCart();

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-borderSoft bg-white p-3.5 shadow-sm transition hover:border-caramel">
      <div className="flex items-center gap-3">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-14 w-14 rounded-xl object-cover"
        />
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-caramel">{label}</span>
          <h4 className="font-display text-sm font-bold text-choco-dark">{product.name}</h4>
          <p className="text-xs font-semibold text-choco-mid">{formatINR(product.price)}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => addToCart(product.id)}
        className="shrink-0 rounded-full bg-choco px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-choco-dark"
      >
        Add
      </button>
    </div>
  );
}
