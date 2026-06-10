import Link from 'next/link';
import type { Venue } from '@/lib/types';
import Tag from '@/components/ui/Tag';
import ImageFrame from './ImageFrame';

export default function VenueCard({ venue }: { venue: Venue }) {
  return (
    <Link href={`/venues/${venue.slug}`} className="group block border border-transparent bg-blackSoft transition-colors hover:border-copper">
      <ImageFrame src={venue.imageUrl} alt={`${venue.name} interior`} aspect="aspect-square" initial={venue.name[0]} />
      <div className="p-4">
        <h3 className="font-display text-h3 font-bold text-cream">{venue.name}</h3>
        <p className="mt-1 font-body text-eyebrow uppercase tracking-wider text-copper">{venue.neighborhood}</p>
        <p className="mt-2 line-clamp-2 font-body text-caption text-creamMuted">{venue.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {venue.vibe_tags.slice(0, 2).map((tag) => (
            <Tag key={tag} label={tag} />
          ))}
        </div>
        <p className="mt-3 font-body text-eyebrow uppercase tracking-wider text-creamMuted">Today: {venue.hours.thursday ?? 'Check hours'}</p>
      </div>
    </Link>
  );
}
