import { notFound } from 'next/navigation';
import ImageFrame from '@/components/cards/ImageFrame';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import CopperRule from '@/components/ui/CopperRule';
import Tag from '@/components/ui/Tag';
import articles from '@/lib/data/articles.json';
import type { Article } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';
import { getBySlug } from '@/lib/utils/getBySlug';
import { renderMarkdown } from '@/lib/utils/markdown';

type PageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return (articles as Article[])
    .filter((article) => article.category === 'scene')
    .map((article) => ({ slug: article.slug }));
}

export function generateMetadata({ params }: PageProps) {
  const article = getBySlug((articles as Article[]).filter((item) => item.category === 'scene'), params.slug);

  if (!article) {
    return {
      title: 'Story Not Found'
    };
  }

  return {
    title: article.title,
    description: article.excerpt
  };
}

export default function SceneDetailPage({ params }: PageProps) {
  const article = getBySlug((articles as Article[]).filter((item) => item.category === 'scene'), params.slug);

  if (!article) notFound();

  return (
    <main className="bg-black">
      <article className="mx-auto max-w-site px-6 py-20">
        <div className="max-w-3xl">
          <CopperRule label="THE SCENE" className="mb-8" />
          <h1 className="font-display text-display font-bold text-cream">{article.title}</h1>
          <p className="mt-5 font-body text-body text-creamMuted">{article.excerpt}</p>
          <p className="mt-6 font-body text-eyebrow uppercase tracking-wider text-copper">
            {formatDate(article.date)} · {article.author}
          </p>
        </div>

        <div className="my-12">
          <ImageFrame src={article.imageUrl} alt={article.imageAlt} aspect="aspect-[16/9]" />
        </div>

        <div
          className="prose-newpour max-w-3xl"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(article.body) }}
        />

        <div className="mt-10 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Tag key={tag} label={tag} />
          ))}
        </div>
      </article>
      <NewsletterEmbed />
    </main>
  );
}
