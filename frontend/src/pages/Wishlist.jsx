import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, PackageCheck } from 'lucide-react';
import { PRODUCTS, formatINR } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

export default function Wishlist() {
  const { wishlist, orderHistory, recordViewed } = useCart();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const wishlistProducts = wishlist
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-caramel">
          Saved &amp; Tracked
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-choco-dark">
          Wishlist &amp; Demo Order History
        </h1>
      </div>

      {/* Wishlist Section */}
      <section className="mb-14">
        <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold text-choco-dark">
          <Heart className="h-5 w-5 text-caramel" />
          Your Wishlist ({wishlistProducts.length})
        </h2>

        {wishlistProducts.length === 0 ? (
          <div className="rounded-2xl border border-borderSoft bg-white p-8 text-center">
            <p className="font-display text-xl font-bold text-choco-dark">Your wishlist is empty</p>
            <p className="mt-1 text-sm text-muted">Tap the heart icon on any treat to save it for later.</p>
            <Link
              to="/menu"
              className="mt-5 inline-block rounded-full bg-choco px-6 py-2.5 text-sm font-semibold text-cream hover:bg-choco-dark"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={(p) => {
                  recordViewed(p.id);
                  setSelectedProduct(p);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Demo Order History & Tracking */}
      <section className="border-t border-borderSoft pt-12">
        <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold text-choco-dark">
          <PackageCheck className="h-5 w-5 text-caramel" />
          Demo Order History &amp; Tracking ({orderHistory.length})
        </h2>

        {orderHistory.length === 0 ? (
          <div className="rounded-2xl border border-borderSoft bg-white p-8 text-center">
            <p className="font-display text-xl font-bold text-choco-dark">No demo orders yet</p>
            <p className="mt-1 text-sm text-muted">
              Complete a demo checkout from your cart to see your generated order ID and status here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orderHistory.map((order) => (
              <div key={order.orderId} className="rounded-2xl border border-borderSoft bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-alt pb-3">
                  <div>
                    <strong className="font-display text-lg text-choco-dark">{order.orderId}</strong>
                    <span className="ml-3 rounded-full bg-[#eef7f2] px-3 py-0.5 text-xs font-semibold text-[#2a6f4e]">
                      {order.status}
                    </span>
                  </div>
                  <strong className="text-base text-choco">{formatINR(order.total)}</strong>
                </div>
                <div className="mt-3 text-xs text-muted">
                  <p>
                    <strong>Recipient:</strong> {order.customerName} ({order.customerPhone}) &bull;{' '}
                    {order.customerAddress}
                  </p>
                  <p className="mt-1">
                    <strong>Items:</strong>{' '}
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
