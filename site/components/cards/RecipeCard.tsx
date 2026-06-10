import Link from 'next/link';
import type { Recipe } from '@/lib/types';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import ImageFrame from './ImageFrame';

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link href={`/pour/${recipe.slug}`} className="group block bg-blackSoft">
      <ImageFrame src={recipe.imageUrl} alt={recipe.title} />
      <div className="p-4">
        <EyebrowLabel label="THE POUR" />
        <h3 className="mt-2 font-display text-h2 font-bold text-cream">{recipe.title}</h3>
        <p className="mt-2 line-clamp-2 font-body text-caption text-creamMuted">{recipe.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Tag label={recipe.difficulty} />
          <span className="font-body text-eyebrow uppercase tracking-wider text-creamMuted">{recipe.glass}</span>
        </div>
      </div>
    </Link>
  );
}
