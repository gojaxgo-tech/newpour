import type { Article } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import Button from '@/components/ui/Button';
import CopperRule from '@/components/ui/CopperRule';
import ImageFrame from './ImageFrame';

export default function ArticleCardFeatured({ article }: { article: Article }) {
  return (
    <article className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
      <div className="group">
        <ImageFrame src={article.imageUrl} alt={article.imageAlt} aspect="aspect-[16/9]" />
      </div>
      <div className="md:pl-8">
        <CopperRule label="THE SCENE" className="mb-6" />
        <h2 className="font-display text-display font-bold text-cream">{article.title}</h2>
        <p className="mt-4 line-clamp-3 font-body text-body text-cream">{article.excerpt}</p>
        <p className="mt-4 font-body text-caption text-creamMuted">
          {formatDate(article.date)} · {article.author}
        </p>
        <Button href={`/scene/${article.slug}`} variant="secondary" className="mt-6">
          Read More →
        </Button>
      </div>
    </article>
  );
}
