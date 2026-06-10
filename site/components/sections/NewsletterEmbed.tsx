import CopperRule from '@/components/ui/CopperRule';

export default function NewsletterEmbed({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="max-w-sm">
        <p className="mb-2 font-body text-sm text-cream">Get the brief every Thursday.</p>
        <iframe
          src="https://embeds.beehiiv.com/BEEHIIV_EMBED_ID"
          data-test-id="beehiiv-embed"
          width="100%"
          height="160"
          frameBorder="0"
          scrolling="no"
          style={{ borderRadius: '2px', border: '1px solid #222222', background: 'transparent' }}
          title="New Pour newsletter signup"
        />
      </div>
    );
  }

  return (
    <section className="bg-greenNight px-6 py-24">
      <div className="mx-auto max-w-[600px] text-center">
        <CopperRule label="THE BRIEF" />
        <h2 className="mt-6 font-display text-display font-bold text-cream">NYC&apos;s alcohol-free scene, every Thursday.</h2>
        <p className="mx-auto mt-4 max-w-sm font-body text-body text-creamMuted">
          No hangovers. No FOMO. The bars, the brands, the people making it happen — delivered before the weekend.
        </p>
        <iframe
          src="https://embeds.beehiiv.com/BEEHIIV_EMBED_ID"
          data-test-id="beehiiv-embed"
          width="100%"
          height="320"
          frameBorder="0"
          scrolling="no"
          style={{ borderRadius: '2px', border: '1px solid #222222', background: 'transparent', marginTop: '2rem' }}
          title="New Pour newsletter signup"
        />
      </div>
    </section>
  );
}
