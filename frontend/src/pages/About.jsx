import { Link } from 'react-router-dom';

export default function About({ onOpenChatbot }) {
  return (
    <div>
      <section className="border-b border-borderSoft bg-cream py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-caramel">
            About CraveCart
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-choco-dark sm:text-5xl">
            Warm hospitality, small-batch craft, and transparent food ordering.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            CraveCart is a demonstration artisan bakery, chocolatier, and café storefront built to showcase a calm, editorial ordering experience—from freshly laminated pastries to grounded AI menu assistance.
          </p>
          <div className="mt-6 rounded-xl border border-borderSoft bg-cream-alt px-4 py-3 text-sm text-choco-mid">
            <strong>Demonstration Brand Notice:</strong> CraveCart is a fictional demonstration brand. No real commercial bakery operations, real payments, or physical deliveries occur.
          </div>
        </div>
      </section>

      <section className="border-b border-borderSoft bg-cream-alt py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border-[6px] border-white shadow-md">
            <img
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80"
              alt="Golden-baked butter croissants"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              Mission &amp; Vision
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
              Honest Presentation Without Clutter
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Our mission is to make browsing handcrafted pastries, chocolates, cakes, snacks, and beverages effortless. Every card and detail modal shows straightforward descriptions, INR pricing, and available ingredient notes.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Our vision pairs warm editorial design with grounded Retrieval-Augmented Generation so guests get accurate answers without fabricated claims.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-block rounded-full bg-choco px-6 py-2.5 text-sm font-semibold text-cream transition hover:bg-choco-dark"
            >
              Explore the Menu
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              Our Values
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
              What Guides the Kitchen
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <article className="rounded-2xl border border-borderSoft bg-white p-6">
              <h3 className="font-display text-xl font-bold text-choco-dark">Small-Batch Focus</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Our demo menu stays intentionally curated at 15 signature items across five categories so every pastry, cake, and beverage feels considered.
              </p>
            </article>
            <article className="rounded-2xl border border-borderSoft bg-white p-6">
              <h3 className="font-display text-xl font-bold text-choco-dark">Ingredient Philosophy</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Each item lists its core available ingredients—such as cultured dairy butter, 70% Belgian cocoa solids, roasted hazelnuts, and 100% Arabica espresso.
              </p>
            </article>
            <article className="rounded-2xl border border-borderSoft bg-white p-6">
              <h3 className="font-display text-xl font-bold text-choco-dark">Zero Guesswork</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                From transparent delivery fees (₹49 standard, free at ₹499+) to grounded AI responses, we never invent policies or hidden charges.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="border-t border-borderSoft bg-cream-alt py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-caramel">
              Craftsmanship
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-choco-dark">
              Cultured Butter, 70% Cocoa &amp; Fresh Brews
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Across Pastries, Chocolates, Cakes, Snacks, and Beverages, we highlight classic pairings: laminated butter croissants, hazelnut praline truffles, three-layer ganache cakes, and slow-steeped cold brew.
            </p>
            <button
              type="button"
              onClick={onOpenChatbot}
              className="mt-6 rounded-full border border-choco px-6 py-2.5 text-sm font-semibold text-choco transition hover:bg-white"
            >
              Ask CraveCart AI About Ingredients
            </button>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border-[6px] border-white shadow-md">
            <img
              src="https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=900&q=80"
              alt="Handcrafted dark chocolate truffles"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
