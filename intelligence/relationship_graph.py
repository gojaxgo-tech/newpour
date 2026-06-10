import json
import sqlite3
from pathlib import Path
from typing import Dict, List, Optional

from new_pour_db import connect, init_db


QUESTION_MAP = {
    "who-knows-who": {"types": None, "label": "Who knows who?"},
    "creator-brand-influence": {
        "types": {"influences", "collaborates_with", "hosts", "sponsors"},
        "label": "Which creators influence which brands?",
    },
    "investor-backing": {"types": {"invests_in", "backs", "funds"}, "label": "Which investors back which companies?"},
    "venue-events": {"types": {"held_at", "hosts"}, "label": "Which venues host which events?"},
    "active-hospitality-groups": {"types": {"owns", "partners_with", "sponsors"}, "label": "Which hospitality groups are active?"},
}


def _profile(value: str) -> Dict[str, object]:
    return json.loads(value or "{}")


def _edge_record(row: sqlite3.Row) -> Dict[str, object]:
    return {
        "relationship_id": row["relationship_id"],
        "relationship_type": row["relationship_type"],
        "description": row["description"],
        "source": row["source"],
        "observed_at": row["observed_at"],
        "confidence": row["confidence"],
        "from": {
            "id": row["from_id"],
            "type": row["from_type"],
            "name": row["from_name"],
            "slug": row["from_slug"],
            "profile": _profile(row["from_profile"]),
        },
        "to": {
            "id": row["to_id"],
            "type": row["to_type"],
            "name": row["to_name"],
            "slug": row["to_slug"],
            "profile": _profile(row["to_profile"]),
        },
    }


def all_edges(db_path: Path, relationship_types: Optional[set] = None) -> List[Dict[str, object]]:
    init_db(db_path)
    params = []
    where = ""
    if relationship_types:
        placeholders = ", ".join("?" for _ in relationship_types)
        where = f"WHERE r.relationship_type IN ({placeholders})"
        params.extend(sorted(relationship_types))

    with connect(db_path) as connection:
        rows = connection.execute(
            f"""
            SELECT
              r.id AS relationship_id,
              r.relationship_type,
              r.description,
              r.source,
              r.observed_at,
              r.confidence,
              f.id AS from_id,
              f.entity_type AS from_type,
              f.name AS from_name,
              f.slug AS from_slug,
              f.profile AS from_profile,
              t.id AS to_id,
              t.entity_type AS to_type,
              t.name AS to_name,
              t.slug AS to_slug,
              t.profile AS to_profile
            FROM relationships r
            JOIN entities f ON f.id = r.from_entity_id
            JOIN entities t ON t.id = r.to_entity_id
            {where}
            ORDER BY r.confidence DESC, r.observed_at DESC, f.name, t.name
            """,
            params,
        ).fetchall()
    return [_edge_record(row) for row in rows]


def entity_network(db_path: Path, query: str, depth: int = 1) -> Dict[str, object]:
    init_db(db_path)
    if depth < 1:
        depth = 1
    if depth > 2:
        depth = 2

    with connect(db_path) as connection:
        entity = connection.execute(
            """
            SELECT id, entity_type, name, slug, profile
            FROM entities
            WHERE LOWER(name) LIKE ? OR LOWER(slug) LIKE ?
            ORDER BY name
            LIMIT 1
            """,
            (f"%{query.lower()}%", f"%{query.lower()}%"),
        ).fetchone()
        if entity is None:
            return {"query": query, "entity": None, "edges": [], "second_degree": []}

        entity_id = int(entity["id"])
        edges = _edges_for_entity(connection, entity_id)
        second_degree = []
        if depth == 2:
            neighbor_ids = set()
            for edge in edges:
                neighbor_ids.add(edge["to"]["id"] if edge["from"]["id"] == entity_id else edge["from"]["id"])
            seen_relationships = {edge["relationship_id"] for edge in edges}
            for neighbor_id in sorted(neighbor_ids):
                for edge in _edges_for_entity(connection, neighbor_id, exclude_entity_id=entity_id):
                    if edge["relationship_id"] not in seen_relationships:
                        second_degree.append(edge)
                        seen_relationships.add(edge["relationship_id"])

    return {
        "query": query,
        "entity": {
            "id": entity["id"],
            "type": entity["entity_type"],
            "name": entity["name"],
            "slug": entity["slug"],
            "profile": _profile(entity["profile"]),
        },
        "edges": edges,
        "second_degree": second_degree,
    }


def _edges_for_entity(
    connection: sqlite3.Connection,
    entity_id: int,
    exclude_entity_id: Optional[int] = None,
) -> List[Dict[str, object]]:
    rows = connection.execute(
        """
        SELECT
          r.id AS relationship_id,
          r.relationship_type,
          r.description,
          r.source,
          r.observed_at,
          r.confidence,
          f.id AS from_id,
          f.entity_type AS from_type,
          f.name AS from_name,
          f.slug AS from_slug,
          f.profile AS from_profile,
          t.id AS to_id,
          t.entity_type AS to_type,
          t.name AS to_name,
          t.slug AS to_slug,
          t.profile AS to_profile
        FROM relationships r
        JOIN entities f ON f.id = r.from_entity_id
        JOIN entities t ON t.id = r.to_entity_id
        WHERE (r.from_entity_id = ? OR r.to_entity_id = ?)
          AND (? IS NULL OR (r.from_entity_id != ? AND r.to_entity_id != ?))
        ORDER BY r.confidence DESC, r.observed_at DESC
        """,
        (entity_id, entity_id, exclude_entity_id, exclude_entity_id, exclude_entity_id),
    ).fetchall()
    return [_edge_record(row) for row in rows]


def graph_summary(db_path: Path) -> Dict[str, object]:
    init_db(db_path)
    with connect(db_path) as connection:
        relationship_types = [
            dict(row)
            for row in connection.execute(
                """
                SELECT relationship_type, COUNT(*) AS count
                FROM relationships
                GROUP BY relationship_type
                ORDER BY count DESC, relationship_type
                """
            )
        ]
        active_entities = [
            dict(row)
            for row in connection.execute(
                """
                SELECT e.name, e.entity_type, e.slug, COUNT(r.id) AS relationship_count
                FROM entities e
                LEFT JOIN relationships r ON r.from_entity_id = e.id OR r.to_entity_id = e.id
                GROUP BY e.id
                ORDER BY relationship_count DESC, e.name
                LIMIT 20
                """
            )
        ]
        totals = {
            "entities": connection.execute("SELECT COUNT(*) AS count FROM entities").fetchone()["count"],
            "relationships": connection.execute("SELECT COUNT(*) AS count FROM relationships").fetchone()["count"],
        }
    return {"totals": totals, "relationship_types": relationship_types, "active_entities": active_entities}


def answer_graph_question(db_path: Path, question: str) -> Dict[str, object]:
    if question not in QUESTION_MAP:
        known = ", ".join(sorted(QUESTION_MAP))
        raise ValueError(f"unknown graph question '{question}', expected one of: {known}")

    spec = QUESTION_MAP[question]
    edges = all_edges(db_path, relationship_types=spec["types"])
    filtered = [_filter_question_edge(question, edge) for edge in edges]
    filtered = [edge for edge in filtered if edge is not None]
    return {"question": question, "label": spec["label"], "count": len(filtered), "edges": filtered}


def _filter_question_edge(question: str, edge: Dict[str, object]) -> Optional[Dict[str, object]]:
    from_type = edge["from"]["type"]
    to_type = edge["to"]["type"]
    rel_type = edge["relationship_type"]

    if question == "creator-brand-influence":
        if from_type == "creator" and to_type in {"brand", "event", "venue"}:
            return edge
        if to_type == "creator" and from_type in {"brand", "event", "venue"}:
            return edge
        return None

    if question == "investor-backing":
        if from_type == "investor" and to_type in {"brand", "venue", "hospitality_group"}:
            return edge
        if to_type == "investor" and from_type in {"brand", "venue", "hospitality_group"}:
            return edge
        return None

    if question == "venue-events":
        if rel_type == "held_at" and from_type == "event" and to_type == "venue":
            return edge
        if rel_type == "hosts" and from_type == "venue" and to_type == "event":
            return edge
        if {from_type, to_type} == {"venue", "event"}:
            return edge
        return None

    if question == "active-hospitality-groups":
        if from_type == "hospitality_group" or to_type == "hospitality_group":
            return edge
        return None

    return edge


def render_graph_report(summary: Dict[str, object], questions: List[Dict[str, object]]) -> str:
    lines = [
        "# New Pour Relationship Graph",
        "",
        f"Entities: {summary['totals']['entities']}",
        f"Relationships: {summary['totals']['relationships']}",
        "",
        "## Most Connected Entities",
        "",
    ]
    for entity in summary["active_entities"]:
        lines.append(f"- {entity['name']} ({entity['entity_type']}): {entity['relationship_count']} relationship(s)")

    lines.extend(["", "## Relationship Types", ""])
    for item in summary["relationship_types"]:
        lines.append(f"- {item['relationship_type']}: {item['count']}")

    lines.extend(["", "## Key Questions", ""])
    for answer in questions:
        lines.append(f"### {answer['label']}")
        if not answer["edges"]:
            lines.append("")
            lines.append("- No relationships found yet.")
            lines.append("")
            continue
        lines.append("")
        for edge in answer["edges"]:
            lines.append(
                f"- {edge['from']['name']} ({edge['from']['type']}) "
                f"--{edge['relationship_type']}--> {edge['to']['name']} ({edge['to']['type']})"
            )
            if edge.get("description"):
                lines.append(f"  - {edge['description']}")
        lines.append("")
    return "\n".join(lines)
