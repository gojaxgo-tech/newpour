# New Pour Site

Phase 1 editorial site for New Pour, the public face of NYC alcohol-free nightlife culture.

## What This Builds

- Homepage with editorial hero, scene stories, venue spotlight, drops, pour, and Beehiiv signup.
- Editorial routes for `scene`, `drops`, `pour`, `venues`, and `newsletter`.
- Static slug pages for stories, products, recipes, and venues.
- JSON-backed content so Cowork/Claude can draft entries without touching the intelligence database.
- Venue schema ready for later app/intelligence integration.

## What This Does Not Build Yet

- CMS writes.
- User accounts.
- Maps/check-ins.
- SQLite intelligence database integration.
- Beehiiv API sync.

## Local Commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

Replace `BEEHIIV_EMBED_ID` in `components/sections/NewsletterEmbed.tsx` when the real embed is available.

## Data Files

- `lib/data/articles.json`
- `lib/data/venues.json`
- `lib/data/products.json`
- `lib/data/recipes.json`

Venue records intentionally include source and verification fields. Seed entries should be verified before public launch.
