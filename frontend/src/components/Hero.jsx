import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Hero({ onOpenChatbot }) {
  const { openDrawer } = useCart();

  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-7"
        >
          <span className="inline-block rounded-full bg-cream-alt px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-choco-mid">
            Small-Batch Bakery &amp; Chocolatier
          </span>

          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.12] tracking-tight text-choco-dark sm:text-5xl lg:text-[3.4rem]">
            Warm pastries, rich cocoa &amp; crafted cravings.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Handcrafted daily with Belgian dark chocolate, cultured butter, and single-origin espresso. Order your favourites in seconds with free delivery above ₹499.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/menu"
              className="rounded-full bg-choco px-6 py-3 text-sm font-semibold text-cream shadow-md transition hover:-translate-y-0.5 hover:bg-choco-dark"
            >
              Explore Menu
            </Link>
            <button
              type="button"
              onClick={() => openDrawer('cart')}
              className="rounded-full border border-choco px-6 py-3 text-sm font-semibold text-choco transition hover:bg-cream-alt"
            >
              View Your Cart
            </button>
            <button
              type="button"
              onClick={onOpenChatbot}
              className="inline-flex items-center gap-2 rounded-full border border-borderSoft bg-white px-5 py-3 text-sm font-semibold text-choco transition hover:border-caramel hover:bg-cream-alt"
            >
              <Sparkles className="h-4 w-4 text-caramel" />
              Ask CraveCart AI
            </button>
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-borderSoft pt-6">
            <div>
              <strong className="block font-display text-2xl text-choco-dark">15+</strong>
              <span className="text-xs text-muted sm:text-sm">Signature Treats</span>
            </div>
            <div className="h-8 w-px bg-borderSoft" aria-hidden="true" />
            <div>
              <strong className="block font-display text-2xl text-choco-dark">30 min</strong>
              <span className="text-xs text-muted sm:text-sm">Fresh Dispatch</span>
            </div>
            <div className="h-8 w-px bg-borderSoft" aria-hidden="true" />
            <div>
              <strong className="block font-display text-2xl text-choco-dark">₹499+</strong>
              <span className="text-xs text-muted sm:text-sm">Free Delivery</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl border-[6px] border-white shadow-xl aspect-[4/4.2]">
            <img
              src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80"
              alt="Rich chocolate truffle cake layered with dark cocoa ganache"
              className="h-full w-full object-cover transition duration-500 hover:scale-105"
            />
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 shadow-md backdrop-blur-sm">
              <span className="inline-block rounded-full bg-choco px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cream">
                Bestseller
              </span>
              <p className="mt-1.5 font-semibold text-choco-dark">Signature Chocolate Truffle Cake</p>
              <p className="text-sm font-bold text-choco-mid">₹549 &bull; Free Delivery Eligible</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
