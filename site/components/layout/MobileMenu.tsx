'use client';

import Link from 'next/link';
import { useState } from 'react';

const links = [
  ['THE SCENE', '/scene'],
  ['THE POUR', '/pour'],
  ['NEW DROPS', '/drops'],
  ['VENUES', '/venues'],
  ['THE BRIEF', '/newsletter']
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="font-body text-2xl text-cream md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
        ☰
      </button>
      <div className={`fixed inset-0 z-50 bg-black transition-transform duration-300 md:hidden ${open ? 'translate-y-0' : '-translate-y-full'}`}>
        <button className="absolute right-6 top-5 font-body text-3xl text-cream" onClick={() => setOpen(false)} aria-label="Close menu">
          ×
        </button>
        <nav className="flex h-full flex-col items-center justify-center gap-4">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="py-4 font-display text-display font-bold text-cream hover:text-copper">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
