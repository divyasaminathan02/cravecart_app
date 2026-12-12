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
              Warm cream mornings &amp; chocolate-rich evenings. Demonstration artisan bakery, chocolatier, and grounded AI storefront.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-semibold">
            <Link to="/" className="transition hover:text-caramel-light">Home</Link>
            <Link to="/menu" className="transition hover:text-caramel-light">Menu</Link>
            <Link to="/about" className="transition hover:text-caramel-light">About</Link>
            <Link to="/contact" className="transition hover:text-caramel-light">Delivery &amp; FAQ</Link>
            <Link to="/ai-chat" className="transition hover:text-caramel-light">CraveCart AI</Link>
          </div>
        </div>

        <div className="mt-8 border-t border-cream/15 pt-6 text-xs text-[#b7a193]">
          &copy; {new Date().getFullYear()} CraveCart. Demonstration storefront &mdash; no real payments or commercial deliveries are processed.
        </div>
      </div>
    </footer>
  );
}
