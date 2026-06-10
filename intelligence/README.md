# New Pour Intelligence Database

New Pour Intelligence Database is an infrastructure-first prototype for tracking the hospitality ecosystem.

It is not a content tool yet. The first job is to build a durable intelligence base that becomes more valuable every week.

Strategic company design:

- `COMPANY_DESIGN.md`

Newsletter/distribution:

- Beehiiv is the newsletter channel.
- The database remains the source of truth.
- Newsletter output should be fed by signals, graph insights, and opportunity briefs.

## Core Entities

- Creators
- Venues
- Brands
- Events
- Investors
- Hospitality Groups

Each entity can hold:

- profile
- relationships
- social links
- news mentions
- growth metrics
- notes
- developments

## Signal Engine

Signal Engine identifies important developments before competitors.

It monitors:

- new product launches
- retail placements
- funding announcements
- venue openings
- creator growth
- hospitality partnerships
- event announcements

It ranks each signal by:

- importance
- urgency
- opportunity

## Relationship Graph

Relationship Graph maps the alcohol-free culture ecosystem.

It answers:

- Who knows who?
- Which creators influence which brands?
- Which investors back which companies?
- Which venues host which events?
- Which hospitality groups are active?

Run graph summary:

```bash
python3 new_pour.py graph --db data/new_pour.sqlite --output data/relationship_graph.md
```

Ask a specific graph question:

```bash
python3 new_pour.py graph --db data/new_pour.sqlite --question creator-brand-influence
```

Inspect one entity network:

```bash
python3 new_pour.py graph --db data/new_pour.sqlite --entity "New Pour Zero Proof" --depth 2
```

Generate a daily signal report:

```bash
python3 new_pour.py signals \
  --db data/new_pour.sqlite \
  --date 2026-06-09 \
  --output data/daily_signal_report.md
```

Generate a Claude/Beehiiv writing brief:

```bash
python3 new_pour.py brief \
  --db data/new_pour.sqlite \
  --date 2026-06-09 \
  --output data/claude_newsletter_brief.md
```

This lets Claude write the newsletter from structured intelligence instead of guessing. New Pour keeps the database, graph, and signals as source of truth; Claude turns the brief into Beehiiv-ready copy.

## Run Demo

Create a local database from sample data:

```bash
python3 new_pour.py init --db data/new_pour.sqlite
python3 new_pour.py import --db data/new_pour.sqlite --input sample_data/sample_intel.json
python3 new_pour.py report --db data/new_pour.sqlite
```

Search entities:

```bash
python3 new_pour.py search --db data/new_pour.sqlite --query "cocktail"
```

Export a full intelligence snapshot:

```bash
python3 new_pour.py export --db data/new_pour.sqlite --output data/new_pour_snapshot.json
```

Run tests:

```bash
python3 -m unittest discover -s tests
```

## Design Rules

- Build intelligence infrastructure first.
- Do not build content features before the database is useful.
- Treat New Pour as intelligence and distribution infrastructure for alcohol-free culture, not as a publication.
- Use Beehiiv as a distribution surface, not as the core product.
- Keep data model simple and additive.
- Track sources and dates for auditability.
- Preserve relationships between people, venues, brands, events, investors, and groups.
- Prefer weekly enrichment over one-time scraping.

## Current Scope

This prototype supports:

- SQLite schema creation
- JSON import
- entity upserts
- relationship tracking
- relationship graph queries
- social links
- news mentions
- growth metrics
- notes
- development tracking
- daily signal scoring/reporting
- Claude/Beehiiv newsletter brief export
- search
- summary report
- JSON export

## Next Build Steps

1. Add source-quality scoring.
2. Add weekly enrichment workflow.
3. Add dedupe review for similar entity names.
4. Add CSV import.
5. Add simple dashboard only after the data model proves useful.
