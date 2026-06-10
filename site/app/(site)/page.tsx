import ArticleCard from '@/components/cards/ArticleCard';
import ArticleCardFeatured from '@/components/cards/ArticleCardFeatured';
import ProductCard from '@/components/cards/ProductCard';
import RecipeCard from '@/components/cards/RecipeCard';
import VenueCard from '@/components/cards/VenueCard';
import Button from '@/components/ui/Button';
import CopperRule from '@/components/ui/CopperRule';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import articles from '@/lib/data/articles.json';
import products from '@/lib/data/products.json';
import recipes from '@/lib/data/recipes.json';
import venues from '@/lib/data/venues.json';
import type { Article, Product, Recipe, Venue } from '@/lib/types';
import { sortByDate } from '@/lib/utils/sortByDate';

export default function HomePage() {
  const sceneArticles = sortByDate((articles as Article[]).filter((article) => article.category === 'scene'));
  const featuredArticle = sceneArticles.find((article) => article.featured) ?? sceneArticles[0];
  const otherArticles = sceneArticles.filter((article) => article.id !== featuredArticle.id).slice(0, 3);
  const featuredVenue = (venues as Venue[]).find((venue) => venue.slug === 'hekate-cafe-elixir-lounge') ?? (venues as Venue[])[0];
  const featuredRecipe = (recipes as Recipe[]).find((recipe) => recipe.featured) ?? (recipes as Recipe[])[0];

  return (
    <>
      <section className="flex min-h-screen flex-col items-center justify-center border-b border-copper bg-black px-6 text-center">
        <EyebrowLabel label="NYC ALCOHOL-FREE NIGHTLIFE" className="mb-6" />
        <h1 className="font-display text-hero font-bold text-cream">
          NYC Nightlife.
          <br />
          Zero <span className="text-copper">Proof.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-lg font-body text-body text-creamMuted">
          The guide to alcohol-free bars, events, drinks, and culture in New York City.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button href="/scene">Explore The Scene</Button>
          <Button href="/newsletter" variant="secondary">Get The Brief</Button>
        </div>
        <div className="mt-16 flex flex-col items-center gap-3 text-copper" aria-hidden>
          <span className="h-10 w-px bg-copper" />
          <span>↓</span>
        </div>
      </section>

      <section className="bg-blackSoft px-6 py-20">
        <div className="mx-auto max-w-site">
          <CopperRule label="THE SCENE" className="mb-8" />
          <h2 className="mb-10 font-display text-display font-bold text-cream">What&apos;s happening.</h2>
          <div className="mb-12"><ArticleCardFeatured article={featuredArticle} /></div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {otherArticles.map((article) => <ArticleCard key={article.id} article={article} />)}
          </div>
          <div className="mt-10 text-center"><Button href="/scene" variant="secondary">All Stories →</Button></div>
        </div>
      </section>

      <section className="bg-greenNight px-6 py-20">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <VenueCard venue={featuredVenue} />
          <div className="md:pl-8">
            <EyebrowLabel label="VENUE SPOTLIGHT" />
            <div className="my-6 h-px bg-copper" />
            <h2 className="font-display text-display font-bold text-cream">{featuredVenue.name}</h2>
            <p className="mt-2 font-body text-caption uppercase tracking-wider text-copper">{featuredVenue.neighborhood}</p>
            <p className="mt-1 font-body text-caption text-creamMuted">{featuredVenue.address}</p>
            <p className="mt-6 font-body text-body text-cream">{featuredVenue.description}</p>
            <div className="mt-6">
              <EyebrowLabel label="WORTH ORDERING" />
              <div className="mt-3 flex flex-wrap gap-2">
                {featuredVenue.drink_highlights.map((drink) => <Tag key={drink} label={drink} variant="copper" />)}
              </div>
            </div>
            <p className="mt-6 font-body text-caption text-creamMuted">Hours: {featuredVenue.hours.thursday}</p>
            <Button href="/venues" variant="secondary" className="mt-8">Explore All Venues →</Button>
          </div>
        </div>
      </section>

      <NewsletterEmbed />

      <section className="bg-black px-6 py-20">
        <div className="mx-auto max-w-site">
          <CopperRule label="NEW DROPS" className="mb-8" />
          <h2 className="mb-10 font-display text-display font-bold text-cream">Just landed.</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(products as Product[]).slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          <div className="mt-10 text-center"><Button href="/drops" variant="secondary">All New Drops →</Button></div>
        </div>
      </section>

      <section className="bg-blackSoft px-6 py-20">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <RecipeCard recipe={featuredRecipe} />
          <div className="md:pl-8">
            <CopperRule label="THE POUR" className="mb-6" />
            <h2 className="font-display text-h1 font-bold text-cream">{featuredRecipe.title}</h2>
            <p className="mt-4 line-clamp-3 font-body text-body text-creamMuted">{featuredRecipe.description}</p>
            <div className="mt-6">
              <EyebrowLabel label="WHAT YOU NEED" />
              <ul className="mt-3 grid gap-2">
                {featuredRecipe.ingredients.slice(0, 3).map((ingredient) => (
                  <li key={ingredient.item} className="font-body text-caption text-creamMuted">{ingredient.amount} {ingredient.unit} {ingredient.item}</li>
                ))}
              </ul>
            </div>
            <Button href={`/pour/${featuredRecipe.slug}`} variant="secondary" className="mt-8">View Recipe →</Button>
          </div>
        </div>
      </section>
    </>
  );
}
