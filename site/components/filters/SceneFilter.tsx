'use client';

import { useState } from 'react';
import type { Article } from '@/lib/types';
import ArticleCard from '@/components/cards/ArticleCard';
import ArticleCardFeatured from '@/components/cards/ArticleCardFeatured';

const filters = ['all', 'news', 'features', 'openings'];

export default function SceneFilter({ articles }: { articles: Article[] }) {
  const [active, setActive] = useState('all');
  const normalized = active === 'features' ? 'feature' : active === 'openings' ? 'opening' : active;
  const filtered = active === 'all' ? articles : articles.filter((article) => article.subcategory === normalized);
  const [first, ...rest] = filtered;

  return (
    <>
      <div className="mb-10 flex flex-wrap gap-3">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActive(filter)}
            className={`border px-4 py-2 font-body text-eyebrow font-semibold uppercase tracking-wider ${active === filter ? 'border-copper bg-copper text-black' : 'border-blackBorder text-creamMuted hover:text-cream'}`}
          >
            {filter}
          </button>
        ))}
      </div>
      {first ? <div className="mb-12"><ArticleCardFeatured article={first} /></div> : null}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </>
  );
}
