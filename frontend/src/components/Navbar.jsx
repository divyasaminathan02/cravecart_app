import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact & FAQ' },
  { to: '/ai-chat', label: 'CraveCart AI' },
];

export default function Navbar({ onOpenChatbot }) {
  const { totals, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-borderSoft bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="CraveCart Home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-choco text-cream">
            <ShoppingBag className="h-4 w-4 text-caramel-light" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-choco-dark">
            Crave<span className="text-caramel">Cart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive ? 'text-choco-dark underline decoration-caramel decoration-2 underline-offset-8' : 'text-muted hover:text-choco-dark'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenChatbot}
            className="hidden items-center gap-1.5 rounded-full border border-borderSoft bg-white px-3.5 py-2 text-xs font-semibold text-choco transition hover:border-caramel hover:bg-cream-alt sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-caramel" />
            Ask AI
          </button>

          <button
            type="button"
            onClick={() => openDrawer('cart')}
            aria-label="Open shopping cart"
            className="inline-flex items-center gap-2 rounded-full bg-choco px-4 py-2 text-sm font-semibold text-cream shadow-sm transition hover:bg-choco-dark"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-caramel px-1.5 py-0.5 text-xs font-bold text-choco-dark">
              {totals.totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-borderSoft bg-white text-choco-dark md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-borderSoft bg-cream px-4 py-4 md:hidden" aria-label="Mobile Navigation">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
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
          </div>
        </nav>
      )}
    </header>
  );
}
