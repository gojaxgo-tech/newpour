import json
import re
import sqlite3
from pathlib import Path
from typing import Dict, Iterable, List, Optional


ENTITY_TYPES = {
    "creator",
    "venue",
    "brand",
    "event",
    "investor",
    "hospitality_group",
}


def slugify(name: str, entity_type: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.strip().lower()).strip("-")
    return f"{entity_type}-{base}"


def connect(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db(db_path: Path) -> None:
    schema_path = Path(__file__).with_name("schema.sql")
    with connect(db_path) as connection:
        connection.executescript(schema_path.read_text(encoding="utf-8"))


def _json(value: Optional[Dict[str, object]]) -> str:
    return json.dumps(value or {}, sort_keys=True)


def upsert_entity(
    connection: sqlite3.Connection,
    entity_type: str,
    name: str,
    profile: Optional[Dict[str, object]] = None,
    source: Optional[str] = None,
) -> int:
    if entity_type not in ENTITY_TYPES:
        known = ", ".join(sorted(ENTITY_TYPES))
        raise ValueError(f"unknown entity_type '{entity_type}', expected one of: {known}")

    slug = slugify(name, entity_type)
    connection.execute(
        """
        INSERT INTO entities(entity_type, name, slug, profile, source)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(slug) DO UPDATE SET
          name=excluded.name,
          profile=excluded.profile,
          source=COALESCE(excluded.source, entities.source),
          last_updated=CURRENT_TIMESTAMP
        """,
        (entity_type, name, slug, _json(profile), source),
    )
    row = connection.execute("SELECT id FROM entities WHERE slug = ?", (slug,)).fetchone()
    return int(row["id"])


def _entity_id(connection: sqlite3.Connection, entity_type: str, name: str) -> int:
    slug = slugify(name, entity_type)
    row = connection.execute("SELECT id FROM entities WHERE slug = ?", (slug,)).fetchone()
    if row is None:
        raise ValueError(f"missing entity '{entity_type}:{name}'")
    return int(row["id"])


def add_relationship(connection: sqlite3.Connection, item: Dict[str, object]) -> None:
    from_ref = item["from"]
    to_ref = item["to"]
    from_id = _entity_id(connection, str(from_ref["type"]), str(from_ref["name"]))
    to_id = _entity_id(connection, str(to_ref["type"]), str(to_ref["name"]))
    connection.execute(
        """
        INSERT OR IGNORE INTO relationships(
          from_entity_id, to_entity_id, relationship_type, description, source, observed_at, confidence
        )
        VALUES (?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), ?)
        """,
        (
            from_id,
            to_id,
            item["type"],
            item.get("description"),
            item.get("source"),
            item.get("observed_at"),
            float(item.get("confidence", 0.5)),
        ),
    )


def add_social_links(connection: sqlite3.Connection, entity_id: int, links: Iterable[Dict[str, object]]) -> None:
    for link in links:
        connection.execute(
            """
            INSERT OR IGNORE INTO social_links(
              entity_id, platform, url, handle, follower_count, observed_at, source
            )
            VALUES (?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), ?)
            """,
            (
                entity_id,
                link["platform"],
                link["url"],
                link.get("handle"),
                link.get("follower_count"),
                link.get("observed_at"),
                link.get("source"),
            ),
        )


def add_news_mentions(connection: sqlite3.Connection, entity_id: int, mentions: Iterable[Dict[str, object]]) -> None:
    for mention in mentions:
        connection.execute(
            """
            INSERT OR IGNORE INTO news_mentions(
              entity_id, title, url, source_name, published_at, summary, sentiment
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                entity_id,
                mention["title"],
                mention.get("url"),
                mention.get("source_name"),
                mention.get("published_at"),
                mention.get("summary"),
                mention.get("sentiment"),
            ),
        )


def add_growth_metrics(connection: sqlite3.Connection, entity_id: int, metrics: Iterable[Dict[str, object]]) -> None:
    for metric in metrics:
        connection.execute(
            """
            INSERT OR IGNORE INTO growth_metrics(
              entity_id, metric_name, metric_value, unit, measured_at, source
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                entity_id,
                metric["metric_name"],
                float(metric["metric_value"]),
                metric.get("unit"),
                metric["measured_at"],
                metric.get("source"),
            ),
        )


def add_notes(connection: sqlite3.Connection, entity_id: int, notes: Iterable[Dict[str, object]]) -> None:
    for note in notes:
        connection.execute(
            """
            INSERT INTO notes(entity_id, note, note_type, source, created_at)
            VALUES (?, ?, COALESCE(?, 'general'), ?, COALESCE(?, CURRENT_TIMESTAMP))
            """,
            (
                entity_id,
                note["note"],
                note.get("note_type"),
                note.get("source"),
                note.get("created_at"),
            ),
        )


def add_developments(connection: sqlite3.Connection, entity_id: int, developments: Iterable[Dict[str, object]]) -> None:
    for development in developments:
        connection.execute(
            """
            INSERT OR IGNORE INTO developments(
              entity_id, development_type, title, summary, source_name, source_url,
              observed_at, source_confidence, metadata
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                entity_id,
                development["development_type"],
                development["title"],
                development.get("summary"),
                development.get("source_name"),
                development.get("source_url"),
                development["observed_at"],
                float(development.get("source_confidence", 0.5)),
                _json(development.get("metadata")),
            ),
        )


def import_intel(db_path: Path, input_path: Path) -> Dict[str, int]:
    init_db(db_path)
    raw = json.loads(input_path.read_text(encoding="utf-8"))
    entities = raw.get("entities", [])
    relationships = raw.get("relationships", [])

    with connect(db_path) as connection:
        for entity in entities:
            entity_id = upsert_entity(
                connection,
                str(entity["type"]),
                str(entity["name"]),
                profile=entity.get("profile"),
                source=entity.get("source") or raw.get("source"),
            )
            add_social_links(connection, entity_id, entity.get("social_links", []))
            add_news_mentions(connection, entity_id, entity.get("news_mentions", []))
            add_growth_metrics(connection, entity_id, entity.get("growth_metrics", []))
            add_notes(connection, entity_id, entity.get("notes", []))
            add_developments(connection, entity_id, entity.get("developments", []))

        for relationship in relationships:
            add_relationship(connection, relationship)

        connection.execute(
            """
            INSERT INTO imports(source_file, entity_count, relationship_count, note)
            VALUES (?, ?, ?, ?)
            """,
            (str(input_path), len(entities), len(relationships), raw.get("note")),
        )

    return {"entities": len(entities), "relationships": len(relationships)}


def report(db_path: Path) -> Dict[str, object]:
    init_db(db_path)
    with connect(db_path) as connection:
        by_type = {
            row["entity_type"]: row["count"]
            for row in connection.execute(
                "SELECT entity_type, COUNT(*) AS count FROM entities GROUP BY entity_type ORDER BY entity_type"
            )
        }
        totals = {
            "entities": connection.execute("SELECT COUNT(*) AS count FROM entities").fetchone()["count"],
            "relationships": connection.execute("SELECT COUNT(*) AS count FROM relationships").fetchone()["count"],
            "social_links": connection.execute("SELECT COUNT(*) AS count FROM social_links").fetchone()["count"],
            "news_mentions": connection.execute("SELECT COUNT(*) AS count FROM news_mentions").fetchone()["count"],
            "growth_metrics": connection.execute("SELECT COUNT(*) AS count FROM growth_metrics").fetchone()["count"],
            "notes": connection.execute("SELECT COUNT(*) AS count FROM notes").fetchone()["count"],
            "developments": connection.execute("SELECT COUNT(*) AS count FROM developments").fetchone()["count"],
        }
        recent_notes = [
            dict(row)
            for row in connection.execute(
                """
                SELECT e.name, e.entity_type, n.note_type, n.note, n.created_at
                FROM notes n
                JOIN entities e ON e.id = n.entity_id
                ORDER BY n.created_at DESC, n.id DESC
                LIMIT 5
                """
            )
        ]
    return {"totals": totals, "by_type": by_type, "recent_notes": recent_notes}


def search(db_path: Path, query: str) -> List[Dict[str, object]]:
    init_db(db_path)
    needle = f"%{query.lower()}%"
    with connect(db_path) as connection:
        rows = connection.execute(
            """
            SELECT id, entity_type, name, slug, profile, source, first_seen, last_updated
            FROM entities
            WHERE LOWER(name) LIKE ? OR LOWER(profile) LIKE ?
            ORDER BY last_updated DESC, name
            """,
            (needle, needle),
        ).fetchall()
    return [_entity_record(row) for row in rows]


def _entity_record(row: sqlite3.Row) -> Dict[str, object]:
    record = dict(row)
    record["profile"] = json.loads(record.get("profile") or "{}")
    return record


def export_snapshot(db_path: Path) -> Dict[str, object]:
    init_db(db_path)
    with connect(db_path) as connection:
        entities = [_entity_record(row) for row in connection.execute("SELECT * FROM entities ORDER BY entity_type, name")]
        relationships = [dict(row) for row in connection.execute("SELECT * FROM relationships ORDER BY id")]
        social_links = [dict(row) for row in connection.execute("SELECT * FROM social_links ORDER BY id")]
        news_mentions = [dict(row) for row in connection.execute("SELECT * FROM news_mentions ORDER BY id")]
        growth_metrics = [dict(row) for row in connection.execute("SELECT * FROM growth_metrics ORDER BY id")]
        notes = [dict(row) for row in connection.execute("SELECT * FROM notes ORDER BY id")]
        developments = []
        for row in connection.execute("SELECT * FROM developments ORDER BY observed_at DESC, id DESC"):
            item = dict(row)
            item["metadata"] = json.loads(item.get("metadata") or "{}")
            developments.append(item)
    return {
        "entities": entities,
        "relationships": relationships,
        "social_links": social_links,
        "news_mentions": news_mentions,
        "growth_metrics": growth_metrics,
        "notes": notes,
        "developments": developments,
    }
