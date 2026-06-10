import NewsletterEmbed from '@/components/sections/NewsletterEmbed';
import CopperRule from '@/components/ui/CopperRule';

export const metadata = {
  title: 'Newsletter',
  description: 'Subscribe to New Pour for NYC alcohol-free nightlife openings, drops, venues, and culture.'
};

export default function NewsletterPage() {
  return (
    <main className="bg-black">
      <section className="mx-auto max-w-site px-6 py-20 text-center">
        <CopperRule label="THE BRIEF" className="mb-8" />
        <h1 className="font-display text-display font-bold text-cream">Before the weekend knows.</h1>
        <p className="mx-auto mt-5 max-w-xl font-body text-body text-creamMuted">
          The bars, openings, product drops, and people shaping NYC alcohol-free nightlife.
        </p>
      </section>
      <NewsletterEmbed />
    </main>
  );
}
