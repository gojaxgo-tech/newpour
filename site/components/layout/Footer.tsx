import Link from 'next/link';
import EyebrowLabel from '@/components/ui/EyebrowLabel';
import NewsletterEmbed from '@/components/sections/NewsletterEmbed';

const explore = [
  ['THE SCENE', '/scene'],
  ['NEW DROPS', '/drops'],
  ['THE POUR', '/pour'],
  ['VENUES', '/venues'],
  ['THE BRIEF', '/newsletter']
];

export default function Footer() {
  return (
    <footer className="border-t border-blackBorder bg-blackDeep px-6 py-16">
      <div className="mx-auto max-w-site">
        <div className="mb-12 grid gap-8 md:grid-cols-[1fr_360px] md:items-start">
          <div>
            <div className="font-display text-h1 font-bold tracking-widest text-copper">NEW POUR</div>
            <p className="mt-2 font-body text-caption text-creamMuted">Alcohol optional. Taste mandatory.</p>
          </div>
          <NewsletterEmbed compact />
        </div>
        <div className="my-8 border-t border-copper opacity-30" />
        <div className="mb-12 grid gap-8 md:grid-cols-3">
          <div>
            <EyebrowLabel label="EXPLORE" />
            <div className="mt-4 grid gap-3">
              {explore.map(([label, href]) => (
                <Link key={href} href={href} className="font-body text-caption text-creamMuted hover:text-cream">
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <EyebrowLabel label="COMPANY" />
            <div className="mt-4 grid gap-3">
              <Link href="#" className="font-body text-caption text-creamMuted hover:text-cream">About</Link>
              <Link href="#" className="font-body text-caption text-creamMuted hover:text-cream">Advertise</Link>
              <a href="mailto:hello@newpour.co" className="font-body text-caption text-creamMuted hover:text-cream">Contact</a>
              <a href="mailto:tips@newpour.co" className="font-body text-caption text-copper hover:text-copperLight">Tips? tips@newpour.co</a>
            </div>
          </div>
          <div>
            <EyebrowLabel label="FOLLOW" />
            <div className="mt-4 grid gap-3">
              <a href="https://instagram.com/newpour" className="font-body text-caption text-creamMuted hover:text-cream">Instagram</a>
              <a href="https://tiktok.com/@newpour" className="font-body text-caption text-creamMuted hover:text-cream">TikTok</a>
              <a href="https://twitter.com/newpour" className="font-body text-caption text-creamMuted hover:text-cream">Twitter/X</a>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-blackBorder pt-8 font-body text-eyebrow uppercase tracking-wider text-creamMuted md:flex-row">
          <p>© 2026 New Pour. NYC only.</p>
          <p>Privacy · Terms</p>
        </div>
      </div>
    </footer>
  );
}
