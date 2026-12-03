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


def edited(change):
    """A copy of the sheet with `change(header, rows)` applied to its rows."""
    header, *rows = SHEET["values"]
    rows = [list(r) for r in rows]
    change(header, rows)
    return {"values": [header] + rows}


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
        rows = edited(lambda header, rows: rows[1].__setitem__(0, "Q1 2027"))
        asks, _ = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertNotIn("DPLT-2239", keys(asks["inbound"]))
        asks, _ = pa.build_asks(rows, "Data Foundation", "2027 Q1")
        self.assertEqual(keys(asks["inbound"]), ["DPLT-2239"])

    def test_outbound_row_with_no_dependent_pillar_is_skipped(self):
        # The real Financial Reporting row in the fixture names no Dependent Pillar.
        asks, warnings = pa.build_asks(SHEET, "Financial Reporting", "2027 Q4")
        self.assertEqual(asks["outbound"], [])
        self.assertTrue(any("no Dependent Pillar" in w for w in warnings))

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

    def test_require_quarter_skips_a_blank_quarter(self):
        # The opposite of the default above, and the reason the flag exists: while
        # the sheet still holds the CURRENT quarter's asks, a blank Quarter is an
        # ask about to be closed out, not next quarter's work. Pinned together with
        # the default test so neither can be changed without the other being seen.
        header, *rows = SHEET["values"]
        rows = [list(r) for r in rows]
        rows[1][0] = ""
        asks, warnings = pa.build_asks(
            {"values": [header] + rows}, "Data Foundation", "2026 Q4", require_quarter=True
        )
        self.assertNotIn("DPLT-2239", keys(asks["inbound"]))
        self.assertTrue(any("DPLT-2239" in w and "no Quarter" in w for w in warnings))

    def test_require_quarter_keeps_rows_that_name_the_quarter(self):
        # The flag must only drop BLANK cells -- a row that names the quarter is
        # unaffected, or the flag would be a way to empty the asks slides.
        asks, warnings = pa.build_asks(SHEET, "Data Foundation", "2026 Q4", require_quarter=True)
        default, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        self.assertEqual(keys(asks["inbound"]), keys(default["inbound"]))
        self.assertEqual(keys(asks["outbound"]), keys(default["outbound"]))

    def test_quarter_column_is_recovered_when_its_header_is_lost(self):
        # The live Asks tab heads its quarter column "Column 1". Without recovery
        # every row maps no quarter at all and a quarter-scoped deck silently takes
        # the whole sheet -- the failure this guard exists for.
        header, *rows = SHEET["values"]
        header = list(header)
        header[0] = "Column 1"
        asks, warnings = pa.build_asks({"values": [header] + [list(r) for r in rows]},
                                       "Data Foundation", "2026 Q4")
        default, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        self.assertEqual(keys(asks["inbound"]), keys(default["inbound"]))
        self.assertTrue(any("Column 1" in w and "fix the sheet header" in w for w in warnings))

    def test_a_lost_quarter_header_still_filters_by_quarter(self):
        # Recovery is only worth anything if the recovered column is then USED to
        # filter: a row in another quarter must still be dropped.
        header, *rows = SHEET["values"]
        header = list(header)
        header[0] = "Column 1"
        asks, _ = pa.build_asks({"values": [header] + [list(r) for r in rows]},
                                "Data Foundation", "2027 Q1")
        other, _ = pa.build_asks(SHEET, "Data Foundation", "2027 Q1")
        self.assertEqual(keys(asks["inbound"]), keys(other["inbound"]))

    def test_no_quarter_like_column_is_not_invented(self):
        # The recovery must not adopt a Need-By or Priority column. With the
        # quarter cells themselves emptied there is nothing to find, and the
        # parser says so rather than picking some other column.
        header, *rows = SHEET["values"]
        header = list(header)
        header[0] = "Column 1"
        blanked = []
        for r in rows:
            r = list(r)
            r[0] = ""
            blanked.append(r)
        asks, warnings = pa.build_asks({"values": [header] + blanked},
                                       "Data Foundation", "2026 Q4")
        self.assertTrue(any("every row treated as undated" in w for w in warnings))
        self.assertFalse(any("fix the sheet header" in w for w in warnings))

    def test_bad_quarter_raises(self):
        with self.assertRaises(ValueError):
            pa.build_asks(SHEET, "Data Foundation", "Q4")

    def test_quarter_cells_in_either_order(self):
        for spelling in ("2026 Q4", "Q4-2026", "q4 2026", "2026-Q4"):
            rows = edited(lambda header, rows: rows[1].__setitem__(0, spelling))
            asks, _ = pa.build_asks(rows, "Data Foundation", "2026 Q4")
            self.assertIn("DPLT-2239", keys(asks["inbound"]), spelling)

    def test_unreadable_quarter_is_skipped_with_a_warning(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(0, "Q4 2026 (carryover)"))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertNotIn("DPLT-2239", keys(asks["inbound"]))
        self.assertTrue(any("DPLT-2239" in w and "not understood" in w for w in warnings))

    def test_ask_of_own_pillar_is_skipped(self):
        def own(header, rows):
            rows[1][header.index("Asking Pillar")] = "Data Foundation"
        asks, warnings = pa.build_asks(edited(own), "Data Foundation", "2026 Q4")
        self.assertNotIn("DPLT-2239", keys(asks["inbound"] + asks["outbound"]))
        self.assertTrue(any("DPLT-2239" in w and "not a cross-pillar ask" in w for w in warnings))

    def test_status_spelling_is_normalized(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Ask Status"), " committed "))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["status"], "Committed")
        self.assertEqual(warnings, [])

    def test_unknown_status_is_kept_and_warned(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Ask Status"), "Declined"))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["status"], "Declined")
        self.assertTrue(any("Declined" in w for w in warnings))

    def _with_ticket(self, text):
        rows = edited(lambda header, rows: rows[1].__setitem__(
            header.index("Dependency Ticket (team L3 epic)"), text))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        return asks["inbound"][0], warnings

    def test_ticket_cell_wrapped_in_a_browse_url_still_links(self):
        # The list is hand-kept: people paste the URL as often as the key.
        ask, warnings = self._with_ticket("https://jira.atl.workiva.net/browse/DPLT-1")
        self.assertEqual(ask["key"], "DPLT-1")
        self.assertEqual(ask["url"], "https://jira.atl.workiva.net/browse/DPLT-1")
        self.assertEqual(ask["ticket_raw"], "https://jira.atl.workiva.net/browse/DPLT-1")
        self.assertEqual(warnings, [])

    def test_ticket_cell_with_a_note_beside_the_key_still_links(self):
        ask, warnings = self._with_ticket("DPLT-1 (waiting on scoping)")
        self.assertEqual(ask["key"], "DPLT-1")
        self.assertEqual(ask["ticket_raw"], "DPLT-1 (waiting on scoping)")
        self.assertEqual(warnings, [])

    def test_ticket_cell_with_two_keys_uses_the_first_and_warns(self):
        ask, warnings = self._with_ticket("DPLT-1, DPLT-2")
        self.assertEqual(ask["key"], "DPLT-1")
        self.assertEqual(ask["ticket_raw"], "DPLT-1, DPLT-2")
        self.assertTrue(any("names 2 Jira keys" in w and "using DPLT-1" in w for w in warnings), warnings)

    def test_ticket_cell_with_no_key_at_all_is_not_linked(self):
        ask, warnings = self._with_ticket("ask Platform in #help")
        self.assertIsNone(ask["key"])
        self.assertEqual(ask["ticket_raw"], "ask Platform in #help")
        self.assertNotIn("url", ask)
        self.assertTrue(any("holds no Jira key" in w for w in warnings), warnings)

    def test_ticket_gets_a_browse_url(self):
        asks, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["url"], "https://jira.atl.workiva.net/browse/DPLT-2239")

    def test_header_below_a_title_row_and_range_offset(self):
        header, *rows = SHEET["values"]
        sheet = {"range": "Asks!A5:S20", "values": [["P&T asks — do not sort"], header] + rows}
        asks, _ = pa.build_asks(sheet, "Data Foundation", "2026 Q4")
        # A5 is the title, A6 the header, A7 the first ask; DPLT-2239 is the second ask.
        self.assertEqual(asks["inbound"][0]["row"], 8)

    def test_unknown_pillar_lists_the_names_in_the_sheet(self):
        with self.assertRaises(pa.PillarNotFound) as caught:
            pa.build_asks(SHEET, "Data Foundations", "2026 Q4")
        self.assertIn("Data Foundation", caught.exception.seen)
        self.assertIn("Sustainability", caught.exception.seen)

    def test_known_pillar_with_no_asks_this_quarter_is_not_an_error(self):
        asks, _ = pa.build_asks(SHEET, "Financial Reporting", "2026 Q4")
        self.assertEqual(asks, {"inbound": [], "outbound": []})

    def test_blank_status_is_kept_warned_and_does_not_crash_main(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Ask Status"), ""))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["status"], pa.NO_STATUS)
        self.assertTrue(any("DPLT-2239" in w and "no Ask Status" in w for w in warnings))
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "sheet.json").write_text(json.dumps(rows), encoding="utf-8")
            data_path = tmp / "pillar_data.json"
            data_path.write_text(json.dumps({"quarter": "2026 Q4"}), encoding="utf-8")
            with contextlib.redirect_stderr(io.StringIO()):
                code = pa.main([str(tmp / "sheet.json"), str(data_path), "--pillar", "Data Foundation"])
            self.assertEqual(code, 0)

    def test_inbound_row_with_no_asking_pillar_is_skipped(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Asking Pillar"), ""))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertNotIn("DPLT-2239", keys(asks["inbound"]))
        self.assertTrue(any("DPLT-2239" in w and "no Asking Pillar" in w for w in warnings))

    def test_line_breaks_inside_a_cell_are_collapsed(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(
            header.index("Dependency (what we need)"), "Data landing zone\nfor   Arcadia data "))
        asks, _ = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["ask"], "Data landing zone for Arcadia data")

    def test_missing_l1_and_l2_warn(self):
        def blank(header, rows):
            for column in ("Initiative L1 Jira Key", "Initiative L1 Name", "Capability L2 Jira Key", "Capability L2 Name"):
                rows[1][header.index(column)] = ""
        asks, warnings = pa.build_asks(edited(blank), "Data Foundation", "2026 Q4")
        self.assertIn("DPLT-2239", keys(asks["inbound"]))
        self.assertTrue(any("DPLT-2239" in w and "no Capability L2" in w for w in warnings))
        self.assertTrue(any("DPLT-2239" in w and "no Initiative L1" in w for w in warnings))

    def test_self_ask_in_another_quarter_is_not_warned(self):
        def own(header, rows):
            rows[1][header.index("Asking Pillar")] = "Data Foundation"
            rows[1][0] = "Q1 2027"
        _, warnings = pa.build_asks(edited(own), "Data Foundation", "2026 Q4")
        self.assertFalse(any("DPLT-2239" in w for w in warnings))

    def test_not_committed_is_a_known_unplanned_status(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Ask Status"), "Not Committed"))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["status"], "Not Committed")
        self.assertEqual(warnings, [])

    def test_tbd_ticket_means_no_ticket_and_warns_by_row(self):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Dependency Ticket (team L3 epic)"), "TBD"))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        self.assertIsNone(asks["inbound"][0]["key"])
        self.assertNotIn("ticket_raw", asks["inbound"][0])
        self.assertEqual(warnings, ["row 3: 'Data landing zone for Arcadia data' has no Dependency Ticket"])

    def test_lower_case_keys_are_upper_cased(self):
        def lower(header, rows):
            rows[1][header.index("Dependency Ticket (team L3 epic)")] = "dplt-2239"
            rows[1][header.index("Capability L2 Jira Key")] = "tpmo-739"
        asks, _ = pa.build_asks(edited(lower), "Data Foundation", "2026 Q4")
        self.assertEqual(asks["inbound"][0]["key"], "DPLT-2239")
        self.assertEqual(asks["inbound"][0]["l2_key"], "TPMO-739")

    def test_empty_sheet(self):
        asks, warnings = pa.build_asks({"values": []}, "Data Foundation", "2026 Q4")
        self.assertEqual(asks, {"inbound": [], "outbound": []})
        self.assertEqual(warnings, ["asks sheet is empty"])


class TestAskStatuses(unittest.TestCase):
    """The sheet's full Ask Status list, per tpm-initiative-review-deck's
    references/cross_team_asks.md. A status the sheet offers must not warn."""

    def _with_status(self, text):
        rows = edited(lambda header, rows: rows[1].__setitem__(header.index("Ask Status"), text))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        return asks["inbound"], warnings

    def test_previously_committed_is_planned_and_does_not_warn(self):
        # Work the pillar already agreed to and is re-confirming. It used to be
        # dropped with "unknown Ask Status", leaving committed work off the plan.
        inbound, warnings = self._with_status("Previously Committed")
        self.assertEqual(inbound[0]["status"], "Previously Committed")
        self.assertEqual(warnings, [])

    def test_every_sheet_status_is_known_and_silent(self):
        for text in (
            "Committed", "Previously Committed", "In Discussion", "Needs Scoping",
            "New", "Not Committed", "Deferred", "Flagged", "Completed",
        ):
            with self.subTest(status=text):
                inbound, warnings = self._with_status(text)
                self.assertEqual(inbound[0]["status"], text)
                self.assertEqual(warnings, [], f"{text} warned")

    def test_status_matching_ignores_case_and_spacing(self):
        inbound, warnings = self._with_status("  previously   COMMITTED ")
        self.assertEqual(inbound[0]["status"], "Previously Committed")
        self.assertEqual(warnings, [])

    def test_intra_pillar_rows_are_dropped_without_a_warning(self):
        # The sheet is telling us to ignore the row, not reporting a problem.
        before, _ = pa.build_asks(SHEET, "Data Foundation", "2026 Q4")
        inbound, warnings = self._with_status("Not an ask - intra-pillar")
        self.assertEqual(len(inbound), len(before["inbound"]) - 1)
        self.assertEqual(warnings, [])

    def test_a_spelling_neither_skill_knows_still_warns(self):
        inbound, warnings = self._with_status("Mostly Committed")
        self.assertEqual(inbound[0]["status"], "Mostly Committed")
        self.assertTrue(any("unknown Ask Status" in w for w in warnings), warnings)


class TestNeedByFormats(unittest.TestCase):
    """Sheets `get_values` returns FORMATTED values, so a Need-By arrives however
    the sheet displays it. These are the forms the live list uses."""

    def _with_need_by(self, text):
        rows = edited(lambda header, rows: rows[1].__setitem__(
            header.index("Need-By (date)"), text))
        asks, warnings = pa.build_asks(rows, "Data Foundation", "2026 Q4")
        return asks["inbound"][0], warnings

    def test_us_date_is_read(self):
        ask, warnings = self._with_need_by("11/30/2026")
        self.assertEqual(ask["need_by"], "2026-11-30")
        self.assertEqual(ask["need_by_raw"], "11/30/2026")
        self.assertEqual(warnings, [])

    def test_month_name_date_is_read(self):
        ask, warnings = self._with_need_by("Nov 15, 2026")
        self.assertEqual(ask["need_by"], "2026-11-15")
        self.assertEqual(warnings, [])

    def test_iso_date_passes_through_untouched(self):
        ask, warnings = self._with_need_by("2026-11-30")
        self.assertEqual(ask["need_by"], "2026-11-30")
        self.assertNotIn("need_by_raw", ask)
        self.assertEqual(warnings, [])

    def test_a_quarter_resolves_to_its_last_day(self):
        ask, warnings = self._with_need_by("2026 Q4")
        self.assertEqual(ask["need_by"], "2026-12-31")
        self.assertEqual(warnings, [])

    def test_two_digit_year_stays_a_warning(self):
        # Deliberately NOT accepted: 11/30/26 is ambiguous by day/month order.
        # parse_jira.py refuses it for milestone dates for the same reason, and
        # references/jira_field_map.md documents the refusal.
        ask, warnings = self._with_need_by("11/30/26")
        self.assertIsNone(ask["need_by"])
        self.assertEqual(ask["need_by_raw"], "11/30/26")
        self.assertTrue(any("not a date we can read" in w for w in warnings), warnings)

    def test_free_text_is_still_no_date(self):
        ask, warnings = self._with_need_by("end of the quarter, hopefully")
        self.assertIsNone(ask["need_by"])
        self.assertTrue(any("not a date we can read" in w for w in warnings), warnings)


class TestJiraMerge(unittest.TestCase):
    def test_jira_status_assignee_and_due_are_merged(self):
        asks, warnings = pa.build_asks(SHEET, "Data Foundation", "2026 Q4", JIRA)
        by_key = {a["key"]: a for a in asks["inbound"] + asks["outbound"]}
        self.assertEqual(by_key["DPLT-2239"]["jira_status"], "Open")
        self.assertEqual(by_key["DPLT-2239"]["assignee"], "Meg Louw")
        self.assertIsNone(by_key["DPLT-1835"]["assignee"])
        self.assertEqual(by_key["INFSYS-2867"]["jira_due"], "2026-10-30")
        self.assertEqual(by_key["DPLT-2239"]["jira_category"], "new")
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
            self.assertIn("7 inbound (3 Committed, 2 In Discussion, 2 New), 1 outbound", err.getvalue())

    def test_unknown_pillar_exits_3(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "sheet.json").write_text(json.dumps(SHEET), encoding="utf-8")
            data_path = tmp / "pillar_data.json"
            data_path.write_text(json.dumps({"quarter": "2026 Q4"}), encoding="utf-8")
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                code = pa.main([str(tmp / "sheet.json"), str(data_path), "--pillar", "Data Foundations"])
            self.assertEqual(code, 3)
            self.assertIn("Pillar names in the sheet:", err.getvalue())
            self.assertNotIn("asks", json.loads(data_path.read_text(encoding="utf-8")))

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
