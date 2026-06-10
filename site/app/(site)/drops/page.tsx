import ProductCard from '@/components/cards/ProductCard';
import CopperRule from '@/components/ui/CopperRule';
import products from '@/lib/data/products.json';
import type { Product } from '@/lib/types';
import { sortByDate } from '@/lib/utils/sortByDate';

export const metadata = {
  title: 'Drops',
  description: 'New alcohol-free bottles, cans, retail placements, and beverage launches worth tracking.'
};

export default function DropsPage() {
  const sortedProducts = sortByDate(products as Product[], 'launch_date');

  return (
    <main className="bg-black px-6 py-20">
      <div className="mx-auto max-w-site">
        <CopperRule label="NEW DROPS" className="mb-8" />
        <div className="mb-12 max-w-3xl">
          <h1 className="font-display text-display font-bold text-cream">Bottles, cans, and shelf moves.</h1>
          <p className="mt-5 font-body text-body text-creamMuted">
            Product launches and retail signals from the alcohol-free brands making noise.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
