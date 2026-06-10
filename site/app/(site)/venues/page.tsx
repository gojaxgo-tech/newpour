import VenueFilter from '@/components/filters/VenueFilter';
import CopperRule from '@/components/ui/CopperRule';
import venues from '@/lib/data/venues.json';
import type { Venue } from '@/lib/types';

export const metadata = {
  title: 'Venues',
  description: 'A living guide to alcohol-free bars, cafes, pop-ups, and nightlife rooms in NYC.'
};

export default function VenuesPage() {
  const sortedVenues = [...(venues as Venue[])].sort((a, b) => a.neighborhood.localeCompare(b.neighborhood));

  return (
    <main className="bg-black px-6 py-20">
      <div className="mx-auto max-w-site">
        <CopperRule label="VENUES" className="mb-8" />
        <div className="mb-12 max-w-3xl">
          <h1 className="font-display text-display font-bold text-cream">The city&apos;s zero-proof rooms.</h1>
          <p className="mt-5 font-body text-body text-creamMuted">
            Bars, cafes, pop-ups, and nightlife spaces where the drink program stands on taste, not apology.
          </p>
        </div>
        <VenueFilter venues={sortedVenues} />
      </div>
    </main>
  );
}
