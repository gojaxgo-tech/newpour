import RecipeCard from '@/components/cards/RecipeCard';
import CopperRule from '@/components/ui/CopperRule';
import recipes from '@/lib/data/recipes.json';
import type { Recipe } from '@/lib/types';

export const metadata = {
  title: 'The Pour',
  description: 'Zero-proof drink builds with structure, taste, and a real point of view.'
};

export default function PourPage() {
  return (
    <main className="bg-black px-6 py-20">
      <div className="mx-auto max-w-site">
        <CopperRule label="THE POUR" className="mb-8" />
        <div className="mb-12 max-w-3xl">
          <h1 className="font-display text-display font-bold text-cream">Drinks with backbone.</h1>
          <p className="mt-5 font-body text-body text-creamMuted">
            Builds for nights when soda with garnish will not do.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(recipes as Recipe[]).map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </div>
    </main>
  );
}
