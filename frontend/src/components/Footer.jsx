import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-choco-dark text-cream-alt">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="font-display text-2xl font-bold text-cream">
              Crave<span className="text-caramel">Cart</span>
            </Link>
            <p className="mt-2 max-w-md text-sm text-[#cbb9ac]">
              CraveCart 2.0 &mdash; Demonstration artisan bakery, chocolatier, and RAG-assisted ordering platform.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-semibold">
            <Link to="/" className="transition hover:text-caramel-light">Home</Link>
            <Link to="/menu" className="transition hover:text-caramel-light">Menu</Link>
            <Link to="/offers" className="transition hover:text-caramel-light">Offers</Link>
            <Link to="/wishlist" className="transition hover:text-caramel-light">Wishlist</Link>
            <Link to="/about" className="transition hover:text-caramel-light">About</Link>
            <Link to="/contact" className="transition hover:text-caramel-light">Contact &amp; FAQ</Link>
          </div>
        </div>

        <div className="mt-8 border-t border-cream/15 pt-6 text-xs text-[#b7a193]">
          &copy; {new Date().getFullYear()} CraveCart 2.0. Demo ordering experience &mdash; no real payments processed.
        </div>
      </div>
    </footer>
  );
}
