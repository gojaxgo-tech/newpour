import Link from 'next/link';
import type { Article } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import EyebrowLabel from '@/components/ui/EyebrowLabel';

export default function BreakingItem({ article }: { article: Article }) {
  return (
    <Link href={`/scene/${article.slug}`} className="block border border-blackBorder bg-black p-5 transition-colors hover:border-copper">
      <EyebrowLabel label="BREAKING" />
      <h3 className="mt-3 font-display text-h3 font-semibold text-cream">{article.title}</h3>
      <p className="mt-4 font-body text-eyebrow uppercase tracking-wider text-creamMuted">{formatDate(article.date)} →</p>
    </Link>
  );
}
