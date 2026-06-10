from pathlib import Path
from typing import Dict, List, Optional

from relationship_graph import answer_graph_question, graph_summary
from signal_engine import daily_signals


def build_newsletter_brief(
    db_path: Path,
    report_date: Optional[str] = None,
    lookback_days: int = 7,
    signal_limit: int = 8,
) -> Dict[str, object]:
    signals = daily_signals(db_path, report_date=report_date, lookback_days=lookback_days, limit=signal_limit)
    summary = graph_summary(db_path)
    graph_questions = [
        answer_graph_question(db_path, "creator-brand-influence"),
        answer_graph_question(db_path, "venue-events"),
        answer_graph_question(db_path, "investor-backing"),
        answer_graph_question(db_path, "active-hospitality-groups"),
    ]
    return {"signals": signals, "graph_summary": summary, "graph_questions": graph_questions}


def render_claude_newsletter_brief(brief: Dict[str, object]) -> str:
    signals = brief["signals"]
    graph_summary_data = brief["graph_summary"]
    graph_questions = brief["graph_questions"]
    lines = [
        "# Claude Newsletter Brief - New Pour",
        "",
        "## Role",
        "",
        "You are writing the New Pour newsletter in Beehiiv.",
        "New Pour is the intelligence and distribution layer for alcohol-free culture.",
        "The newsletter is an output surface, not the source of truth.",
        "",
        "## Editorial Rules",
        "",
        "- Write from the structured brief below.",
        "- Do not invent facts, numbers, quotes, partnerships, funding, or placements.",
        "- If a fact is low-confidence, phrase it as a signal to watch, not a confirmed claim.",
        "- Keep the tone useful, sharp, and category-aware.",
        "- Avoid generic wellness language and generic newsletter filler.",
        "- Prioritize operators, brands, creators, venues, investors, and partnerships.",
        "- Make the issue useful even if the reader skims it in 90 seconds.",
        "",
        "## Beehiiv Output Requested",
        "",
        "Create:",
        "",
        "1. Subject line: 5 options.",
        "2. Preview text: 3 options.",
        "3. Issue title.",
        "4. Opening note: 90-130 words.",
        "5. Top signals section.",
        "6. Relationship watch section.",
        "7. Opportunity watch section.",
        "8. One question for readers.",
        "9. CTA: reply with a signal, venue, brand, creator, or partnership to track.",
        "",
        "## Issue Context",
        "",
        f"- Report date: {signals['report_date']}",
        f"- Lookback: {signals['lookback_days']} day(s)",
        f"- Signals available: {signals['count']}",
        f"- Entities tracked: {graph_summary_data['totals']['entities']}",
        f"- Relationships tracked: {graph_summary_data['totals']['relationships']}",
        "",
        "## Top Signals",
        "",
    ]

    if not signals["signals"]:
        lines.append("- No ranked signals found for this period.")
    else:
        for index, signal in enumerate(signals["signals"], start=1):
            lines.append(f"### {index}. {signal['title']}")
            lines.append(f"- Entity: {signal['entity_name']} ({signal['entity_type']})")
            lines.append(f"- Type: {signal['development_type'].replace('_', ' ')}")
            lines.append(
                f"- Scores: importance {signal['importance']} | urgency {signal['urgency']} | "
                f"opportunity {signal['opportunity']} | total {signal['total_score']}"
            )
            if signal.get("summary"):
                lines.append(f"- Summary: {signal['summary']}")
            if signal.get("source_name") or signal.get("source_url"):
                source = signal.get("source_name") or "source"
                url = signal.get("source_url") or ""
                lines.append(f"- Source: {source} {url}".strip())
            lines.append(f"- Why it matters: {', '.join(signal['reasons'])}")
            lines.append("")

    lines.extend(["## Relationship Context", ""])
    for question in graph_questions:
        lines.append(f"### {question['label']}")
        if not question["edges"]:
            lines.append("- No relationship data yet.")
            lines.append("")
            continue
        for edge in question["edges"][:5]:
            lines.append(
                f"- {edge['from']['name']} ({edge['from']['type']}) "
                f"--{edge['relationship_type']}--> {edge['to']['name']} ({edge['to']['type']})"
            )
            if edge.get("description"):
                lines.append(f"  - {edge['description']}")
            lines.append(f"  - Confidence: {edge['confidence']}")
        lines.append("")

    lines.extend(
        [
            "## Most Connected Entities",
            "",
        ]
    )
    for entity in graph_summary_data["active_entities"][:8]:
        lines.append(f"- {entity['name']} ({entity['entity_type']}): {entity['relationship_count']} relationship(s)")

    lines.extend(
        [
            "",
            "## Opportunity Framing",
            "",
            "- Treat retail placements as distribution signals.",
            "- Treat creator growth as partnership surface area.",
            "- Treat venue/event movement as activation opportunities.",
            "- Treat investor movement as category validation, not automatic proof.",
            "- Treat hospitality group activity as a possible multi-venue expansion path.",
            "",
            "## Do Not Include",
            "",
            "- Do not describe New Pour as just a newsletter.",
            "- Do not promise comprehensive coverage yet.",
            "- Do not imply private relationships are confirmed unless the brief says they are confirmed.",
            "- Do not add alcohol-forward language; keep the alcohol-free culture position clear.",
        ]
    )
    return "\n".join(lines)

