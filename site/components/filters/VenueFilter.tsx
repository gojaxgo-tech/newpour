'use client';

import { useMemo, useState } from 'react';
import type { Venue } from '@/lib/types';
import VenueCard from '@/components/cards/VenueCard';

export default function VenueFilter({ venues }: { venues: Venue[] }) {
  const neighborhoods = useMemo(() => ['ALL', ...Array.from(new Set(venues.map((venue) => venue.neighborhood.toUpperCase())))], [venues]);
  const [active, setActive] = useState('ALL');
  const filtered = active === 'ALL' ? venues : venues.filter((venue) => venue.neighborhood.toUpperCase() === active);
  const verifiedCount = venues.filter((venue) => venue.verified).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        {neighborhoods.map((neighborhood) => (
          <button
            key={neighborhood}
            onClick={() => setActive(neighborhood)}
            className={`border px-4 py-2 font-body text-eyebrow font-semibold uppercase tracking-wider ${active === neighborhood ? 'border-copper bg-copper text-black' : 'border-blackBorder text-creamMuted hover:text-cream'}`}
          >
            {neighborhood}
          </button>
        ))}
      </div>
      <div className="mb-10 border-b border-blackBorder pb-4 font-body text-caption text-creamMuted">
        <span className="text-copper">{verifiedCount}</span> venues verified
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((venue) => (
          <VenueCard key={venue.id} venue={venue} />
        ))}
      </div>
      {verifiedCount < 20 ? (
        <div className="mt-12 border border-blackBorder bg-blackSoft p-8 text-center">
          <h2 className="font-display text-h2 font-bold text-cream">Know a spot we missed?</h2>
          <p className="mt-3 font-body text-creamMuted">We verify every entry. Send it to tips@newpour.co</p>
          <a className="mt-6 inline-flex border border-copper px-7 py-3.5 font-body font-semibold uppercase tracking-wider text-cream hover:text-white" href="mailto:tips@newpour.co">
            Submit a venue
          </a>
        </div>
      ) : null}
    </>
  );
}
