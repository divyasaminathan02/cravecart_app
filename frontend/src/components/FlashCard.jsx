import { FALLBACK_IMAGE, formatINR } from '../data/products';

export default function FlashCard({ product, onOpenDetails }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-sm">
      <div className="flex items-center gap-4 p-4">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-20 w-20 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-caramel">
            {product.category}
          </span>
          <h4 className="truncate font-display text-lg font-bold text-choco-dark">{product.name}</h4>
          <p className="mt-0.5 text-sm font-bold text-choco">{formatINR(product.price)}</p>
        </div>
      </div>
      <div className="border-t border-cream-alt bg-cream/60 px-4 py-3 text-xs text-muted">
        <p className="line-clamp-2">{product.description}</p>
        {product.highlights?.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {product.highlights.map((hl) => (
                <span key={hl} className="rounded-full bg-cream-alt px-2.5 py-0.5 font-semibold text-choco-mid">
                  {hl}
                </span>
              ))}
            </div>
            {onOpenDetails && (
              <button
                type="button"
                onClick={() => onOpenDetails(product)}
                className="font-semibold text-choco underline underline-offset-2 hover:text-choco-dark"
              >
                Ingredients
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
