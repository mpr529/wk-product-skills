"""Unit tests for parse_asks.py (stdlib only)."""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import parse_asks as pa

FIXTURES = Path(__file__).resolve().parent / "fixtures"
# Real rows from the P&T Pillar to Pillar Asks list (2026-10-08): every row that
# involves Data Foundation, plus rows for other pillars and another quarter.
SHEET = json.loads((FIXTURES / "asks_sheet_2026q4.json").read_text(encoding="utf-8"))
# The asks' L3 tickets in the Jira MCP batch shape, trimmed to the fields used.
JIRA = json.loads((FIXTURES / "asks_jira_batch.json").read_text(encoding="utf-8"))


def keys(asks):
    return [a["key"] for a in asks]


class TestBuildAsks(unittest.TestCase):
    def test_splits_inbound_and_outbound_for_the_pillar(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        self.assertEqual(
            keys(asks["inbound"]),
            ["DPLT-2239", "DPS-341", "CUBE-1105", "DPLT-1835", "DPLT-2070", "ESG-16175", "CARB-4001"],
        )
        self.assertEqual(keys(asks["outbound"]), ["INFSYS-2867"])

    def test_other_pillars_rows_are_ignored(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        everything = keys(asks["inbound"]) + keys(asks["outbound"])
        self.assertNotIn("TPMO-1231", everything)  # AI & Automation
        self.assertNotIn("OMR-478", everything)  # Frameworks
        self.assertNotIn("ATTACH-6032", everything)  # Reports and Productivity

    def test_pillar_match_ignores_case_and_spacing(self):
        asks, _ = pa.build_asks(SHEET, "  data   FOUNDATION ", "2026 Q4")
        self.assertEqual(len(asks["inbound"]), 7)

    def test_other_quarters_are_dropped(self):
        asks, _ = pa.build_asks(SHEET, "Financial Reporting", "2026 Q4")
        self.assertEqual(asks["outbound"], [])  # its only row is Q4 2027
        asks, _ = pa.build_asks(SHEET, "Financial Reporting", "2027 Q4")
        self.assertEqual(len(asks["outbound"]), 1)

    def test_every_status_is_kept(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        statuses = {a["status"] for a in asks["inbound"]}
        self.assertEqual(statuses, {"Committed", "New", "In Discussion"})

    def test_fields_are_mapped_by_header(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        first = asks["inbound"][0]
        self.assertEqual(first["asking_pillar"], "Sustainability")
        self.assertEqual(first["l1_key"], "TPMO-212")
        self.assertEqual(first["l1_name"], "Unified and Competitive Carbon")
        self.assertEqual(first["l2_key"], "TPMO-739")
        self.assertEqual(first["ask"], "Data landing zone for Arcadia data")
        self.assertEqual(first["need_by"], "2026-12-31")
        self.assertEqual(first["team"], "Data Platform")
        self.assertEqual(first["row"], 3)

    def test_columns_are_found_when_the_sheet_reorders_them(self):
        header, *rows = SHEET["values"]
        order = list(reversed(range(len(header))))
        shuffled = [[r[i] if i < len(r) else "" for i in order] for r in [header] + rows]
        asks, _ = pa.build_asks({"values": shuffled}, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["key"], "DPLT-2239")

    def test_missing_required_column_raises(self):
        header, *rows = SHEET["values"]
        drop = header.index("Dependent Pillar")
        cut = [[c for i, c in enumerate(r) if i != drop] for r in [header] + rows]
        with self.assertRaises(ValueError):
            pa.build_asks({"values": cut}, "Data Foundation", "2026 Q4")

    def test_bad_need_by_is_dropped_with_a_warning(self):
        header, *rows = SHEET["values"]
        rows = [list(r) for r in rows]
        rows[1][header.index("Need-By (date)")] = "end of Q4"
        asks, warnings = pa.build_asks({"values": [header] + rows}, "Data Foundation", "2026 Q4")
        self.assertIsNone(asks["inbound"][0]["need_by"])
        self.assertTrue(any("DPLT-2239" in w and "end of Q4" in w for w in warnings))

    def test_missing_ticket_warns(self):
        header, *rows = SHEET["values"]
        rows = [list(r) for r in rows]
        rows[1][header.index("Dependency Ticket (team L3 epic)")] = ""
        asks, warnings = pa.build_asks({"values": [header] + rows}, "Data Foundation", "2026 Q4")
        self.assertIsNone(asks["inbound"][0]["key"])
        self.assertTrue(any("row 3" in w and "no Dependency Ticket" in w for w in warnings))

    def test_blank_quarter_is_included_with_a_warning(self):
        header, *rows = SHEET["values"]
        rows = [list(r) for r in rows]
        rows[1][0] = ""
        asks, warnings = pa.build_asks({"values": [header] + rows}, "Data Foundation", "2026 Q4")
        self.assertIn("DPLT-2239", keys(asks["inbound"]))
        self.assertTrue(any("no Quarter" in w for w in warnings))

    def test_bad_quarter_raises(self):
        with self.assertRaises(ValueError):
            pa.build_asks(SHEET, "Data Foundation", "Q4")

    def test_empty_sheet(self):
        asks, warnings = pa.build_asks({"values": []}, "Data Foundation", "2026 Q4")
        self.assertEqual(asks, {"inbound": [], "outbound": []})
        self.assertEqual(warnings, ["asks sheet is empty"])


class TestJiraMerge(unittest.TestCase):
    def test_jira_status_assignee_and_due_are_merged(self):
        asks, warnings = pa.build_asks(SHEET, "Data Foundation", "2026 Q4", JIRA)
        by_key = {a["key"]: a for a in asks["inbound"] + asks["outbound"]}
        self.assertEqual(by_key["DPLT-2239"]["jira_status"], "Open")
        self.assertEqual(by_key["DPLT-2239"]["assignee"], "Meg Louw")
        self.assertIsNone(by_key["DPLT-1835"]["assignee"])
        self.assertEqual(by_key["INFSYS-2867"]["jira_due"], "2026-10-30")
        self.assertEqual(warnings, [])

    def test_missing_issue_warns(self):
        trimmed = {"results": [r for r in JIRA["results"] if r["item_id"] != "DPLT-2070"]}
        asks, warnings = pa.build_asks(SHEET, "Data Foundation", "2026 Q4", trimmed)
        dplt = next(a for a in asks["inbound"] if a["key"] == "DPLT-2070")
        self.assertNotIn("jira_status", dplt)
        self.assertTrue(any("DPLT-2070" in w and "not found" in w for w in warnings))

    def test_moved_issue_resolves_by_requested_key(self):
        moved = {"results": [{"item_id": "OLD-1", "success": True,
                              "data": {"key": "NEW-9", "fields": {"status": {"name": "Open"}}}}]}
        lookup = pa.jira_lookup(moved)
        self.assertEqual(lookup["OLD-1"]["jira_status"], "Open")
        self.assertEqual(lookup["NEW-9"]["jira_status"], "Open")

    def test_without_jira_no_jira_fields_are_set(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        self.assertNotIn("jira_status", asks["inbound"][0])


class TestMain(unittest.TestCase):
    def test_writes_asks_into_pillar_data(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "sheet.json").write_text(json.dumps(SHEET), encoding="utf-8")
            (tmp / "jira.json").write_text(json.dumps(JIRA), encoding="utf-8")
            data_path = tmp / "pillar_data.json"
            data_path.write_text(json.dumps({"quarter": "2026 Q4", "initiatives": []}), encoding="utf-8")
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                code = pa.main([str(tmp / "sheet.json"), str(data_path), "--pillar", "Data Foundation",
                                "--jira", str(tmp / "jira.json")])
            self.assertEqual(code, 0)
            data = json.loads(data_path.read_text(encoding="utf-8"))
            self.assertEqual(data["initiatives"], [])
            self.assertEqual(data["asks"]["pillar"], "Data Foundation")
            self.assertEqual(len(data["asks"]["inbound"]), 7)
            self.assertIn("7 inbound (5 Committed or In Discussion), 1 outbound", err.getvalue())

    def test_bad_quarter_in_pillar_data_exits_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "sheet.json").write_text(json.dumps(SHEET), encoding="utf-8")
            data_path = tmp / "pillar_data.json"
            data_path.write_text(json.dumps({"quarter": "soon"}), encoding="utf-8")
            with contextlib.redirect_stderr(io.StringIO()):
                code = pa.main([str(tmp / "sheet.json"), str(data_path), "--pillar", "Data Foundation"])
            self.assertEqual(code, 2)


if __name__ == "__main__":
    unittest.main()
