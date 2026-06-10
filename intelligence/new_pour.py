#!/usr/bin/env python3
"""CLI for the New Pour Intelligence Database prototype."""

import argparse
import json
from pathlib import Path

from new_pour_db import export_snapshot, import_intel, init_db, report, search
from newsletter_brief import build_newsletter_brief, render_claude_newsletter_brief
from relationship_graph import answer_graph_question, entity_network, graph_summary, render_graph_report
from signal_engine import daily_signals, render_daily_signal_report


def main() -> int:
    parser = argparse.ArgumentParser(description="New Pour Intelligence Database")
    subparsers = parser.add_subparsers(dest="command", required=True)

    init_parser = subparsers.add_parser("init", help="Create or migrate the local database.")
    init_parser.add_argument("--db", required=True, help="SQLite database path.")

    import_parser = subparsers.add_parser("import", help="Import structured intelligence JSON.")
    import_parser.add_argument("--db", required=True, help="SQLite database path.")
    import_parser.add_argument("--input", required=True, help="Input JSON file.")

    report_parser = subparsers.add_parser("report", help="Print database summary.")
    report_parser.add_argument("--db", required=True, help="SQLite database path.")

    search_parser = subparsers.add_parser("search", help="Search entities.")
    search_parser.add_argument("--db", required=True, help="SQLite database path.")
    search_parser.add_argument("--query", required=True, help="Search query.")

    export_parser = subparsers.add_parser("export", help="Export a JSON snapshot.")
    export_parser.add_argument("--db", required=True, help="SQLite database path.")
    export_parser.add_argument("--output", required=True, help="Output JSON file.")

    signals_parser = subparsers.add_parser("signals", help="Generate ranked daily signal report.")
    signals_parser.add_argument("--db", required=True, help="SQLite database path.")
    signals_parser.add_argument("--date", help="Report date in YYYY-MM-DD format. Defaults to today.")
    signals_parser.add_argument("--lookback-days", type=int, default=7, help="Days to scan for developments.")
    signals_parser.add_argument("--limit", type=int, default=25, help="Maximum signals to include.")
    signals_parser.add_argument("--output", help="Optional Markdown report output path.")

    graph_parser = subparsers.add_parser("graph", help="Explore the relationship graph.")
    graph_parser.add_argument("--db", required=True, help="SQLite database path.")
    graph_parser.add_argument(
        "--question",
        choices=[
            "who-knows-who",
            "creator-brand-influence",
            "investor-backing",
            "venue-events",
            "active-hospitality-groups",
        ],
        help="Optional graph question to answer.",
    )
    graph_parser.add_argument("--entity", help="Entity name or slug to inspect.")
    graph_parser.add_argument("--depth", type=int, default=1, help="Network depth for --entity, max 2.")
    graph_parser.add_argument("--output", help="Optional Markdown graph report output path.")

    brief_parser = subparsers.add_parser("brief", help="Generate a Claude/Beehiiv newsletter brief from intelligence data.")
    brief_parser.add_argument("--db", required=True, help="SQLite database path.")
    brief_parser.add_argument("--date", help="Report date in YYYY-MM-DD format. Defaults to today.")
    brief_parser.add_argument("--lookback-days", type=int, default=7, help="Days to scan for developments.")
    brief_parser.add_argument("--signal-limit", type=int, default=8, help="Maximum signals to include.")
    brief_parser.add_argument("--output", required=True, help="Markdown brief output path.")

    args = parser.parse_args()
    db_path = Path(args.db)

    if args.command == "init":
        init_db(db_path)
        print(json.dumps({"db": str(db_path), "status": "ready"}, indent=2))
    elif args.command == "import":
        result = import_intel(db_path, Path(args.input))
        print(json.dumps(result, indent=2))
    elif args.command == "report":
        print(json.dumps(report(db_path), indent=2))
    elif args.command == "search":
        print(json.dumps({"results": search(db_path, args.query)}, indent=2))
    elif args.command == "export":
        snapshot = export_snapshot(db_path)
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(snapshot, indent=2, sort_keys=True), encoding="utf-8")
        print(json.dumps({"output": str(output), "entities": len(snapshot["entities"])}, indent=2))
    elif args.command == "signals":
        result = daily_signals(
            db_path,
            report_date=args.date,
            lookback_days=args.lookback_days,
            limit=args.limit,
        )
        if args.output:
            output = Path(args.output)
            output.parent.mkdir(parents=True, exist_ok=True)
            output.write_text(render_daily_signal_report(result), encoding="utf-8")
        print(json.dumps({"report_date": result["report_date"], "signals": result["signals"]}, indent=2))
    elif args.command == "graph":
        if args.entity:
            print(json.dumps(entity_network(db_path, args.entity, depth=args.depth), indent=2))
        elif args.question:
            print(json.dumps(answer_graph_question(db_path, args.question), indent=2))
        else:
            summary = graph_summary(db_path)
            questions = [
                answer_graph_question(db_path, "who-knows-who"),
                answer_graph_question(db_path, "creator-brand-influence"),
                answer_graph_question(db_path, "investor-backing"),
                answer_graph_question(db_path, "venue-events"),
                answer_graph_question(db_path, "active-hospitality-groups"),
            ]
            if args.output:
                output = Path(args.output)
                output.parent.mkdir(parents=True, exist_ok=True)
                output.write_text(render_graph_report(summary, questions), encoding="utf-8")
            print(json.dumps({"summary": summary, "questions": questions}, indent=2))
    elif args.command == "brief":
        brief = build_newsletter_brief(
            db_path,
            report_date=args.date,
            lookback_days=args.lookback_days,
            signal_limit=args.signal_limit,
        )
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(render_claude_newsletter_brief(brief), encoding="utf-8")
        print(
            json.dumps(
                {
                    "output": str(output),
                    "report_date": brief["signals"]["report_date"],
                    "signals": brief["signals"]["count"],
                },
                indent=2,
            )
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
