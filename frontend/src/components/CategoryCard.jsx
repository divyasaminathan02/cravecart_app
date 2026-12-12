import { FALLBACK_IMAGE } from '../data/products';

export default function CategoryCard({ category, count, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category.name)}
      className="group overflow-hidden rounded-2xl border border-borderSoft bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-caramel hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-cream-alt">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-caramel">
          {count} items
        </span>
        <h3 className="mt-0.5 font-display text-lg font-bold text-choco-dark">{category.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">{category.subtitle}</p>
      </div>
    </button>
  );
}
