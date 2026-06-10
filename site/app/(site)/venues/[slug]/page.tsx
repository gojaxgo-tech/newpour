import { notFound } from 'next/navigation';
import ImageFrame from '@/components/cards/ImageFrame';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import Button from '@/components/ui/Button';
import CopperRule from '@/components/ui/CopperRule';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import Tag from '@/components/ui/Tag';
import venues from '@/lib/data/venues.json';
import type { Venue } from '@/lib/types';
import { getBySlug } from '@/lib/utils/getBySlug';

type PageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return (venues as Venue[]).map((venue) => ({ slug: venue.slug }));
}

export function generateMetadata({ params }: PageProps) {
  const venue = getBySlug(venues as Venue[], params.slug);

  if (!venue) {
    return {
      title: 'Venue Not Found'
    };
  }

  return {
    title: `${venue.name} | Venues`,
    description: venue.description
  };
}

export default function VenueDetailPage({ params }: PageProps) {
  const venue = getBySlug(venues as Venue[], params.slug);

  if (!venue) notFound();

  const hours = Object.entries(venue.hours).filter(([, value]) => Boolean(value));

  return (
    <main className="bg-black">
      <section className="mx-auto grid max-w-site gap-12 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <CopperRule label="VENUE" className="mb-8" />
          <h1 className="font-display text-display font-bold text-cream">{venue.name}</h1>
          <p className="mt-3 font-body text-eyebrow uppercase tracking-wider text-copper">
            {venue.neighborhood} · {venue.borough} · {venue.price_range}
          </p>
          <p className="mt-6 max-w-2xl font-body text-body text-creamMuted">{venue.description}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {venue.vibe_tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </div>
        </div>
        <ImageFrame src={venue.imageUrl} alt={`${venue.name} interior`} aspect="aspect-square" initial={venue.name[0]} />
      </section>

      <section className="border-y border-blackBorder bg-blackSoft px-6 py-16">
        <div className="mx-auto grid max-w-site gap-10 md:grid-cols-3">
          <div>
            <EyebrowLabel label="ADDRESS" />
            <p className="mt-3 font-body text-cream">{venue.address}</p>
            <p className="mt-2 font-body text-caption text-creamMuted">
              {venue.verified ? `Verified ${venue.verified_date}` : 'Needs verification'}
            </p>
          </div>
          <div>
            <EyebrowLabel label="DRINKS" />
            <ul className="mt-3 grid gap-2 font-body text-creamMuted">
              {venue.drink_highlights.map((drink) => (
                <li key={drink}>{drink}</li>
              ))}
            </ul>
          </div>
          <div>
            <EyebrowLabel label="HOURS" />
            <ul className="mt-3 grid gap-2 font-body text-creamMuted">
              {hours.map(([day, value]) => (
                <li key={day}>
                  <span className="capitalize text-cream">{day}:</span> {value}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-site flex-wrap gap-4 px-6 py-14">
        {venue.website ? <Button href={venue.website}>Website</Button> : null}
        {venue.instagram ? <Button href={venue.instagram} variant="secondary">Instagram</Button> : null}
      </section>
      <NewsletterEmbed />
    </main>
  );
}
