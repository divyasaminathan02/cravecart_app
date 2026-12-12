import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/offers', label: 'Offers' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar({ onOpenChatbot }) {
  const { totals, wishlist, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = navSearch.trim();
    navigate(q ? `/menu?search=${encodeURIComponent(q)}` : '/menu');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-borderSoft bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="CraveCart Home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-choco text-cream">
            <ShoppingBag className="h-4 w-4 text-caramel-light" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-choco-dark">
            Crave<span className="text-caramel">Cart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-choco-dark underline decoration-caramel decoration-2 underline-offset-8'
                    : 'text-muted hover:text-choco-dark'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={handleSearchSubmit} className="relative hidden w-48 md:block xl:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search menu..."
            aria-label="Search menu"
            className="w-full rounded-full border border-borderSoft bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-choco"
          />
        </form>

        <div className="flex items-center gap-2">
          <Link
            to="/wishlist"
            aria-label="Wishlist and Orders"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-borderSoft bg-white text-choco transition hover:border-caramel"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C98A4B] px-1 text-[10px] font-bold text-choco-dark">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onOpenChatbot}
            className="hidden items-center gap-1.5 rounded-full border border-borderSoft bg-white px-3 py-2 text-xs font-semibold text-choco transition hover:border-caramel sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-caramel" />
            Assistant
          </button>

          <button
            type="button"
            onClick={() => openDrawer('cart')}
            aria-label="Open shopping cart"
            className="inline-flex items-center gap-1.5 rounded-full bg-choco px-3.5 py-2 text-xs font-semibold text-cream shadow-sm transition hover:bg-choco-dark sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-caramel px-1.5 py-0.5 text-[11px] font-bold text-choco-dark">
              {totals.totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-borderSoft bg-white text-choco-dark lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-borderSoft bg-cream px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-3 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search pastries, cakes..."
              aria-label="Mobile search menu"
              className="w-full rounded-full border border-borderSoft bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-choco"
            />
          </form>
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {[...NAV_ITEMS, { to: '/wishlist', label: 'Wishlist & Orders' }].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive ? 'bg-cream-alt text-choco-dark' : 'text-muted hover:bg-cream-alt'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
