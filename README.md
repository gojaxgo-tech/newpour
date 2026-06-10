# New Pour

New Pour is the intelligence and distribution infrastructure for alcohol-free culture, starting with NYC nightlife.

The project has two tracks:

- `site/` - Phase 1 public editorial site for audience capture, venue discovery, drops, recipes, and Beehiiv signup.
- `intelligence/` - Phase 2 intelligence database and signal engine for creators, venues, brands, events, investors, hospitality groups, relationships, and weekly market signals.

## Operating Thesis

New Pour should not become just another newsletter. If it never published a single article, it should still become valuable because it owns:

- a verified venue and brand graph,
- early category signals,
- relationship intelligence,
- audience distribution,
- editorial taste,
- and a repeatable weekly research workflow.

## Current Build Stage

Phase 1 is active.

The immediate objective is to launch a credible public site that can collect subscribers and show the brand point of view while the intelligence system grows behind it.

## What Belongs Here

- New Pour public site work.
- New Pour entity database work.
- Signal engine work.
- Venue/brand/creator research.
- Beehiiv handoff briefs.
- Project memory, decision logs, and operating docs.

## What Does Not Belong Here Yet

- User accounts.
- Consumer app features.
- Maps and check-ins.
- Paid member areas.
- Live API writes.
- Rebuilds of working Project 7 lab systems.

## Key Commands

Site:

```bash
cd site
npm install
npm run dev
npm run typecheck
npm run build
```

Intelligence:

```bash
cd intelligence
python3 -m unittest discover -s tests
python3 new_pour.py signals --db data/new_pour.sqlite --output data/daily_signal_report.md
python3 new_pour.py graph --db data/new_pour.sqlite --output data/relationship_graph.md
python3 new_pour.py brief --db data/new_pour.sqlite --output data/claude_newsletter_brief.md
```

## Immediate Next Actions

1. Install and validate the site dependencies.
2. Replace `BEEHIIV_EMBED_ID` in `site/components/sections/NewsletterEmbed.tsx`.
3. Verify venue seed data before public launch.
4. Swap placeholder Unsplash imagery for owned or approved visuals.
5. Decide whether to create a dedicated GitHub repo for this folder.
