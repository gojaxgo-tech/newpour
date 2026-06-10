import SceneFilter from '@/components/filters/SceneFilter';
import CopperRule from '@/components/ui/CopperRule';
import articles from '@/lib/data/articles.json';
import type { Article } from '@/lib/types';
import { sortByDate } from '@/lib/utils/sortByDate';

export const metadata = {
  title: 'The Scene',
  description: 'Openings, features, and news from NYC alcohol-free nightlife.'
};

export default function ScenePage() {
  const sceneArticles = sortByDate((articles as Article[]).filter((article) => article.category === 'scene'));

  return (
    <main className="bg-black px-6 py-20">
      <div className="mx-auto max-w-site">
        <CopperRule label="THE SCENE" className="mb-8" />
        <div className="mb-12 max-w-3xl">
          <h1 className="font-display text-display font-bold text-cream">Rooms, openings, and people worth knowing.</h1>
          <p className="mt-5 font-body text-body text-creamMuted">
            Alcohol-free nightlife is not a substitute. It is a culture with its own rooms, operators, crowds, and taste.
          </p>
        </div>
        <SceneFilter articles={sceneArticles} />
      </div>
    </main>
  );
}
