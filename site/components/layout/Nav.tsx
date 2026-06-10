'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Button from '@/components/ui/Button';
import MobileMenu from './MobileMenu';

const links = [
  ['THE SCENE', '/scene'],
  ['THE POUR', '/pour'],
  ['NEW DROPS', '/drops'],
  ['VENUES', '/venues']
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-blackBorder bg-black/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-site items-center justify-between px-6">
        <Link href="/" aria-label="New Pour home">
          <span className="font-display text-2xl font-bold text-copper">N</span>
          <span className="font-display text-2xl font-bold text-cream">P</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`font-body text-eyebrow font-semibold uppercase tracking-widest transition-colors hover:text-cream ${pathname.startsWith(href) ? 'text-copper' : 'text-creamMuted'}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <Button href="/newsletter" size="sm">Get The Brief</Button>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
