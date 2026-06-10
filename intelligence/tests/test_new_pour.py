import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from new_pour_db import export_snapshot, import_intel, report, search
from newsletter_brief import build_newsletter_brief, render_claude_newsletter_brief
from relationship_graph import answer_graph_question, entity_network, graph_summary, render_graph_report
from signal_engine import daily_signals, render_daily_signal_report


class NewPourIntelTests(unittest.TestCase):
    def test_import_report_search_and_export(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            db_path = Path(tmpdir) / "new_pour.sqlite"
            result = import_intel(db_path, ROOT / "sample_data" / "sample_intel.json")
            self.assertEqual(result["entities"], 6)
            self.assertEqual(result["relationships"], 6)

            summary = report(db_path)
            self.assertEqual(summary["totals"]["entities"], 6)
            self.assertEqual(summary["totals"]["relationships"], 6)
            self.assertEqual(summary["totals"]["developments"], 7)
            self.assertEqual(summary["by_type"]["creator"], 1)
            self.assertEqual(summary["by_type"]["venue"], 1)

            results = search(db_path, "cocktail")
            names = {item["name"] for item in results}
            self.assertIn("The Copper Room", names)
            self.assertIn("Maya Collins", names)

            snapshot = export_snapshot(db_path)
            self.assertEqual(len(snapshot["entities"]), 6)
            self.assertEqual(len(snapshot["relationships"]), 6)
            self.assertEqual(len(snapshot["developments"]), 7)

            graph = graph_summary(db_path)
            self.assertEqual(graph["totals"]["relationships"], 6)
            creator_brand = answer_graph_question(db_path, "creator-brand-influence")
            self.assertGreaterEqual(creator_brand["count"], 1)
            self.assertIn("Maya Collins", {edge["from"]["name"] for edge in creator_brand["edges"]})
            venue_events = answer_graph_question(db_path, "venue-events")
            self.assertEqual(venue_events["count"], 1)
            network = entity_network(db_path, "New Pour Zero Proof", depth=2)
            self.assertEqual(network["entity"]["name"], "New Pour Zero Proof")
            self.assertGreaterEqual(len(network["edges"]), 2)
            graph_report = render_graph_report(graph, [creator_brand, venue_events])
            self.assertIn("New Pour Relationship Graph", graph_report)

            signals = daily_signals(db_path, report_date="2026-06-09", lookback_days=7)
            self.assertEqual(signals["count"], 7)
            self.assertGreaterEqual(signals["signals"][0]["total_score"], signals["signals"][-1]["total_score"])
            rendered = render_daily_signal_report(signals)
            self.assertIn("New Pour Daily Signal Report", rendered)
            self.assertIn("Ranked Signals", rendered)

            brief = build_newsletter_brief(db_path, report_date="2026-06-09")
            rendered_brief = render_claude_newsletter_brief(brief)
            self.assertIn("Claude Newsletter Brief", rendered_brief)
            self.assertIn("Beehiiv Output Requested", rendered_brief)
            self.assertIn("Do not invent facts", rendered_brief)

    def test_cli_flow(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            db_path = Path(tmpdir) / "new_pour.sqlite"
            export_path = Path(tmpdir) / "snapshot.json"

            subprocess.run(
                [sys.executable, str(ROOT / "new_pour.py"), "init", "--db", str(db_path)],
                check=True,
                capture_output=True,
                text=True,
            )
            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "new_pour.py"),
                    "import",
                    "--db",
                    str(db_path),
                    "--input",
                    str(ROOT / "sample_data" / "sample_intel.json"),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            report_result = subprocess.run(
                [sys.executable, str(ROOT / "new_pour.py"), "report", "--db", str(db_path)],
                check=True,
                capture_output=True,
                text=True,
            )
            payload = json.loads(report_result.stdout)
            self.assertEqual(payload["totals"]["entities"], 6)
            self.assertEqual(payload["totals"]["developments"], 7)

            signal_result = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "new_pour.py"),
                    "signals",
                    "--db",
                    str(db_path),
                    "--date",
                    "2026-06-09",
                    "--output",
                    str(Path(tmpdir) / "signals.md"),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            signals_payload = json.loads(signal_result.stdout)
            self.assertEqual(len(signals_payload["signals"]), 7)

            graph_result = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "new_pour.py"),
                    "graph",
                    "--db",
                    str(db_path),
                    "--question",
                    "creator-brand-influence",
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            graph_payload = json.loads(graph_result.stdout)
            self.assertGreaterEqual(graph_payload["count"], 1)

            brief_path = Path(tmpdir) / "claude_brief.md"
            brief_result = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "new_pour.py"),
                    "brief",
                    "--db",
                    str(db_path),
                    "--date",
                    "2026-06-09",
                    "--output",
                    str(brief_path),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            brief_payload = json.loads(brief_result.stdout)
            self.assertEqual(brief_payload["signals"], 7)
            self.assertTrue(brief_path.exists())

            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "new_pour.py"),
                    "export",
                    "--db",
                    str(db_path),
                    "--output",
                    str(export_path),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            self.assertTrue(export_path.exists())


if __name__ == "__main__":
    unittest.main()
