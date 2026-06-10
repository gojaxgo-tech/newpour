from datetime import date, datetime, timedelta
import json
import sqlite3
from pathlib import Path
from typing import Dict, List, Optional

from new_pour_db import connect, init_db


DEVELOPMENT_WEIGHTS = {
    "funding_announcement": {"importance": 28, "urgency": 18, "opportunity": 18},
    "retail_placement": {"importance": 25, "urgency": 18, "opportunity": 24},
    "product_launch": {"importance": 22, "urgency": 16, "opportunity": 22},
    "venue_opening": {"importance": 22, "urgency": 20, "opportunity": 20},
    "hospitality_partnership": {"importance": 20, "urgency": 18, "opportunity": 25},
    "event_announcement": {"importance": 16, "urgency": 24, "opportunity": 18},
    "creator_growth": {"importance": 18, "urgency": 14, "opportunity": 20},
}

ENTITY_WEIGHTS = {
    "brand": {"importance": 8, "opportunity": 8},
    "venue": {"importance": 7, "opportunity": 7},
    "creator": {"importance": 6, "opportunity": 8},
    "event": {"importance": 5, "opportunity": 7},
    "investor": {"importance": 8, "opportunity": 5},
    "hospitality_group": {"importance": 9, "opportunity": 6},
}

OPPORTUNITY_KEYWORDS = {
    "partner": 8,
    "collaboration": 8,
    "sponsor": 7,
    "launch": 6,
    "opening": 7,
    "expansion": 8,
    "distribution": 9,
    "retail": 8,
    "series": 6,
    "tasting": 6,
}


def _parse_date(value: str) -> date:
    return datetime.fromisoformat(value[:10]).date()


def _recency_score(observed_at: str, report_date: date) -> int:
    age = max(0, (report_date - _parse_date(observed_at)).days)
    if age == 0:
        return 25
    if age <= 2:
        return 18
    if age <= 7:
        return 10
    return 3


def _keyword_score(text: str) -> int:
    lowered = text.lower()
    return min(20, sum(score for keyword, score in OPPORTUNITY_KEYWORDS.items() if keyword in lowered))


def _relationship_count(connection: sqlite3.Connection, entity_id: int) -> int:
    row = connection.execute(
        """
        SELECT COUNT(*) AS count
        FROM relationships
        WHERE from_entity_id = ? OR to_entity_id = ?
        """,
        (entity_id, entity_id),
    ).fetchone()
    return int(row["count"])


def _social_reach(connection: sqlite3.Connection, entity_id: int) -> int:
    row = connection.execute(
        "SELECT COALESCE(MAX(follower_count), 0) AS reach FROM social_links WHERE entity_id = ?",
        (entity_id,),
    ).fetchone()
    return int(row["reach"] or 0)


def score_development(row: Dict[str, object], relationship_count: int, social_reach: int, report_date: date) -> Dict[str, object]:
    dev_type = str(row["development_type"])
    entity_type = str(row["entity_type"])
    base = DEVELOPMENT_WEIGHTS.get(dev_type, {"importance": 10, "urgency": 10, "opportunity": 10})
    entity_base = ENTITY_WEIGHTS.get(entity_type, {"importance": 4, "opportunity": 4})
    text = " ".join(str(row.get(key) or "") for key in ("title", "summary"))
    recency = _recency_score(str(row["observed_at"]), report_date)
    source_confidence = float(row.get("source_confidence") or 0.5)
    relationship_bonus = min(12, relationship_count * 3)
    reach_bonus = 0
    if social_reach >= 100000:
        reach_bonus = 10
    elif social_reach >= 25000:
        reach_bonus = 6
    elif social_reach >= 5000:
        reach_bonus = 3
    keyword_bonus = _keyword_score(text)

    importance = min(100, round(base["importance"] + entity_base["importance"] + relationship_bonus + reach_bonus + source_confidence * 15))
    urgency = min(100, round(base["urgency"] + recency + source_confidence * 10))
    opportunity = min(100, round(base["opportunity"] + entity_base["opportunity"] + keyword_bonus + relationship_bonus + source_confidence * 12))
    total = round(importance * 0.4 + urgency * 0.25 + opportunity * 0.35)

    reasons = [
        f"{dev_type.replace('_', ' ')} signal",
        f"{entity_type.replace('_', ' ')} entity",
        f"{relationship_count} known relationship(s)",
        f"source confidence {source_confidence:.2f}",
    ]
    if recency >= 18:
        reasons.append("fresh signal")
    if keyword_bonus:
        reasons.append("opportunity language detected")
    if reach_bonus:
        reasons.append("social reach bonus")

    return {
        "importance": importance,
        "urgency": urgency,
        "opportunity": opportunity,
        "total_score": total,
        "reasons": reasons,
    }


def daily_signals(db_path: Path, report_date: Optional[str] = None, lookback_days: int = 7, limit: int = 25) -> Dict[str, object]:
    init_db(db_path)
    target_date = _parse_date(report_date) if report_date else date.today()
    since = target_date - timedelta(days=lookback_days)
    signals = []

    with connect(db_path) as connection:
        rows = connection.execute(
            """
            SELECT d.*, e.name AS entity_name, e.entity_type, e.slug
            FROM developments d
            JOIN entities e ON e.id = d.entity_id
            WHERE date(d.observed_at) BETWEEN date(?) AND date(?)
            ORDER BY d.observed_at DESC, d.id DESC
            """,
            (since.isoformat(), target_date.isoformat()),
        ).fetchall()

        for row in rows:
            record = dict(row)
            record["metadata"] = json.loads(record.get("metadata") or "{}")
            entity_id = int(record["entity_id"])
            scores = score_development(
                record,
                relationship_count=_relationship_count(connection, entity_id),
                social_reach=_social_reach(connection, entity_id),
                report_date=target_date,
            )
            signals.append({**record, **scores})

    signals.sort(key=lambda item: (item["total_score"], item["importance"], item["urgency"]), reverse=True)
    return {
        "report_date": target_date.isoformat(),
        "lookback_days": lookback_days,
        "count": len(signals[:limit]),
        "signals": signals[:limit],
    }


def render_daily_signal_report(result: Dict[str, object]) -> str:
    lines = [
        f"# New Pour Daily Signal Report - {result['report_date']}",
        "",
        f"Lookback: {result['lookback_days']} day(s)",
        f"Signals: {result['count']}",
        "",
    ]
    if not result["signals"]:
        lines.append("No signals found.")
        return "\n".join(lines)

    lines.extend(["## Ranked Signals", ""])
    for index, signal in enumerate(result["signals"], start=1):
        lines.append(
            f"{index}. **{signal['title']}** - {signal['entity_name']} "
            f"({signal['development_type'].replace('_', ' ')})"
        )
        lines.append(
            f"   - Scores: importance {signal['importance']} | urgency {signal['urgency']} | "
            f"opportunity {signal['opportunity']} | total {signal['total_score']}"
        )
        if signal.get("summary"):
            lines.append(f"   - Summary: {signal['summary']}")
        if signal.get("source_name") or signal.get("source_url"):
            source = signal.get("source_name") or "source"
            url = signal.get("source_url")
            lines.append(f"   - Source: [{source}]({url})" if url else f"   - Source: {source}")
        lines.append(f"   - Why it matters: {', '.join(signal['reasons'])}")
        lines.append("")

    lines.extend(["## Next Actions", ""])
    for signal in result["signals"][:3]:
        lines.append(
            f"- Review `{signal['entity_name']}` for partnership, lead, content, or research follow-up."
        )
    return "\n".join(lines)
