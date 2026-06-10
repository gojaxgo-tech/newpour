import Link from 'next/link';
import type { Product } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import ImageFrame from './ImageFrame';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/drops/${product.slug}`} className="group block bg-blackSoft">
      <ImageFrame src={product.imageUrl} alt={`${product.brand} ${product.name}`} aspect="aspect-[4/3]" />
      <div className="p-4">
        <EyebrowLabel label="NEW DROP" />
        <p className="mt-1 font-body text-caption text-creamMuted">{product.brand}</p>
        <h3 className="font-display text-h3 font-semibold text-cream">{product.name}</h3>
        <div className="mt-3">
          <Tag label={product.category} />
        </div>
        <p className="mt-3 font-body text-eyebrow uppercase tracking-wider text-creamMuted">{formatDate(product.launch_date)}</p>
      </div>
    </Link>
  );
}
