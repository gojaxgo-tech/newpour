import Link from 'next/link';
import type { Article } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import ImageFrame from './ImageFrame';

const categoryPath = {
  scene: 'scene',
  drops: 'scene',
  pour: 'scene',
  venues: 'scene'
};

export default function ArticleCard({ article, className = '' }: { article: Article; className?: string }) {
  return (
    <Link href={`/${categoryPath[article.category]}/${article.slug}`} className={`group block bg-blackSoft ${className}`}>
      <ImageFrame src={article.imageUrl} alt={article.imageAlt} />
      <div className="p-4">
        <EyebrowLabel label={article.category === 'scene' ? 'THE SCENE' : article.category.toUpperCase()} />
        <h3 className="mt-2 font-display text-h2 font-bold leading-tight text-cream group-hover:underline group-hover:decoration-copper group-hover:underline-offset-4">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-2 font-body text-caption text-creamMuted">{article.excerpt}</p>
        <p className="mt-3 font-body text-eyebrow uppercase tracking-wider text-creamMuted">
          {formatDate(article.date)} · {article.author}
        </p>
      </div>
    </Link>
  );
}
