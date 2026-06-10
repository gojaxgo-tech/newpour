import { notFound } from 'next/navigation';
import ImageFrame from '@/components/cards/ImageFrame';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import CopperRule from '@/components/ui/CopperRule';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import products from '@/lib/data/products.json';
import type { Product } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import { getBySlug } from '@/lib/utils/getBySlug';

type PageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return (products as Product[]).map((product) => ({ slug: product.slug }));
}

export function generateMetadata({ params }: PageProps) {
  const product = getBySlug(products as Product[], params.slug);

  if (!product) {
    return {
      title: 'Drop Not Found'
    };
  }

  return {
    title: `${product.brand} ${product.name} | Drops`,
    description: product.description
  };
}

export default function DropDetailPage({ params }: PageProps) {
  const product = getBySlug(products as Product[], params.slug);

  if (!product) notFound();

  return (
    <main className="bg-black">
      <section className="mx-auto grid max-w-site gap-12 px-6 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <ImageFrame src={product.imageUrl} alt={`${product.brand} ${product.name}`} aspect="aspect-[4/3]" />
        <div>
          <CopperRule label="NEW DROP" className="mb-8" />
          <p className="font-body text-caption text-creamMuted">{product.brand}</p>
          <h1 className="mt-2 font-display text-display font-bold text-cream">{product.name}</h1>
          <p className="mt-5 font-body text-body text-creamMuted">{product.description}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-blackBorder bg-blackSoft px-6 py-16">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-3">
          <div>
            <EyebrowLabel label="CATEGORY" />
            <p className="mt-3 font-body capitalize text-cream">{product.category}</p>
          </div>
          <div>
            <EyebrowLabel label="LAUNCH DATE" />
            <p className="mt-3 font-body text-cream">{formatDate(product.launch_date)}</p>
          </div>
          <div>
            <EyebrowLabel label="PRICE" />
            <p className="mt-3 font-body text-cream">{product.price_point ?? 'Check brand channels'}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-6 py-14">
        <EyebrowLabel label="AVAILABLE AT" />
        <div className="mt-4 flex flex-wrap gap-2">
          {product.available_at.map((retailer) => (
            <Tag key={retailer} label={retailer} variant="copper" />
          ))}
        </div>
      </section>
      <NewsletterEmbed />
    </main>
  );
}
