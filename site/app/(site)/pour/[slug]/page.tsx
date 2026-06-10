import { notFound } from 'next/navigation';
import ImageFrame from '@/components/cards/ImageFrame';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import CopperRule from '@/components/ui/CopperRule';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import recipes from '@/lib/data/recipes.json';
import type { Recipe } from '@/lib/types';
import { getBySlug } from '@/lib/utils/getBySlug';

type PageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return (recipes as Recipe[]).map((recipe) => ({ slug: recipe.slug }));
}

export function generateMetadata({ params }: PageProps) {
  const recipe = getBySlug(recipes as Recipe[], params.slug);

  if (!recipe) {
    return {
      title: 'Recipe Not Found'
    };
  }

  return {
    title: recipe.title,
    description: recipe.description
  };
}

export default function PourDetailPage({ params }: PageProps) {
  const recipe = getBySlug(recipes as Recipe[], params.slug);

  if (!recipe) notFound();

  return (
    <main className="bg-black">
      <section className="mx-auto grid max-w-site gap-12 px-6 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <ImageFrame src={recipe.imageUrl} alt={recipe.title} aspect="aspect-[4/3]" />
        <div>
          <CopperRule label="THE POUR" className="mb-8" />
          <h1 className="font-display text-display font-bold text-cream">{recipe.title}</h1>
          <p className="mt-5 font-body text-body text-creamMuted">{recipe.description}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {recipe.tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-blackBorder bg-blackSoft px-6 py-16">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-3">
          <div>
            <EyebrowLabel label="GLASS" />
            <p className="mt-3 font-body text-cream">{recipe.glass}</p>
          </div>
          <div>
            <EyebrowLabel label="GARNISH" />
            <p className="mt-3 font-body text-cream">{recipe.garnish}</p>
          </div>
          <div>
            <EyebrowLabel label="DIFFICULTY" />
            <p className="mt-3 font-body capitalize text-cream">{recipe.difficulty}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-site gap-12 px-6 py-16 lg:grid-cols-2">
        <div>
          <EyebrowLabel label="INGREDIENTS" />
          <ul className="mt-5 grid gap-3 font-body text-creamMuted">
            {recipe.ingredients.map((ingredient) => (
              <li key={`${ingredient.amount}-${ingredient.item}`} className="border-b border-blackBorder pb-3">
                <span className="text-cream">{ingredient.amount} {ingredient.unit}</span> {ingredient.item}
                {ingredient.note ? <span className="text-copper"> · {ingredient.note}</span> : null}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <EyebrowLabel label="METHOD" />
          <ol className="mt-5 grid gap-4 font-body text-creamMuted">
            {recipe.steps.map((step, index) => (
              <li key={step} className="grid grid-cols-[2rem_1fr] gap-3">
                <span className="font-display text-h3 text-copper">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <NewsletterEmbed />
    </main>
  );
}
