"""Tests for build_roadmap.py: Solutions, tentative dates, notes and the plan diff."""
import copy
import datetime
import json
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPTS = os.path.join(HERE, "..", "scripts")
sys.path.insert(0, SCRIPTS)
import build_roadmap  # noqa: E402

PLAN_FIXTURE = os.path.join(HERE, "..", "..", "pillar-proposed-roadmap", "test", "fixtures", "pillar_data_sustainability_2026q4.json")


def load_plan():
    with open(PLAN_FIXTURE, encoding="utf-8") as f:
        return json.load(f)


CATALOG = {
    "groups": ["Financial Reporting", "Sustainability"],
    "solutions": [
        {"id": "sec-reporting", "name": "SEC Reporting", "group": "Financial Reporting"},
        {"id": "esef-reporting", "name": "ESEF Reporting", "group": "Financial Reporting"},
        {"id": "carbon", "name": "Carbon", "group": "Sustainability"},
    ],
}


def raw_for(data, labels=None, descriptions=None):
    """A jira_raw.json shaped like Step 1's, for the keys in `data`."""
    labels = labels or {}
    descriptions = descriptions or {}

    def issue(key):
        fields = {"description": descriptions.get(key, "")}
        if key in labels:
            fields["labels"] = labels[key]
        return {"key": key, "fields": fields}

    return {"initiatives": [
        dict(issue(i["key"]), capabilities=[issue(c["key"]) for c in i["capabilities"]])
        for i in data["initiatives"]
    ]}


class SolutionsTest(unittest.TestCase):
    def test_reads_catalog_labels_in_catalog_order(self):
        labels = {"labels": ["fr", "solution-carbon", "Solution-SEC-Reporting", "solution-carbon", "solution-made-up"]}
        self.assertEqual(build_roadmap.solutions_of(labels, CATALOG), (["sec-reporting", "carbon"], ["solution-made-up"]))
        self.assertEqual(build_roadmap.solutions_of({}, CATALOG), ([], []))

    def test_older_labels_count_as_the_category_that_covers_them(self):
        catalog = dict(CATALOG, aliases={"sec-reporting-old": "sec-reporting"})
        labels = {"labels": ["solution-sec-reporting-old", "solution-sec-reporting", "solution-carbon"]}
        self.assertEqual(build_roadmap.solutions_of(labels, catalog), (["sec-reporting", "carbon"], []))

    def test_rollup_is_most_used_first(self):
        caps = [{"solutions": ["carbon"]}, {"solutions": ["esef-reporting", "carbon"]}, {"solutions": ["sec-reporting"]}, {}]
        self.assertEqual(build_roadmap.rollup_solutions(caps, CATALOG), ["carbon", "sec-reporting", "esef-reporting"])

    def test_bundled_catalog_matches_the_dashboard_shape(self):
        catalog = build_roadmap.load_catalog()
        ids = [s["id"] for s in catalog["solutions"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(s["group"] in catalog["groups"] for s in catalog["solutions"]))
        self.assertTrue(set(catalog["aliases"].values()) <= set(ids), "every older id maps to a catalog entry")


class AsksBaselinesTest(unittest.TestCase):
    def test_each_quarter_names_a_review_date_and_a_readable_copy(self):
        with open(os.path.join(build_roadmap.HERE, "asks_baselines.json")) as f:
            baselines = json.load(f)
        self.assertIn("2026 Q4", baselines)
        for quarter, entry in baselines.items():
            self.assertRegex(quarter, r"^\d{4} Q[1-4]$")
            datetime.date.fromisoformat(entry["plan_date"])
            self.assertRegex(entry["sheet_id"], r"^[A-Za-z0-9_-]{30,}$")
            self.assertNotEqual(entry["sheet_id"], "11qE_BugVS6ao2hIgr6GsItBhmIJwr4o7SHCq-uDUzd8",
                                "the live asks list, not a copy")
            self.assertTrue(entry["tab"])


class LooseDateTest(unittest.TestCase):
    def test_two_digit_year_and_month_name(self):
        self.assertEqual(build_roadmap.loose_date("12/15/26 (tentative)", 2026), datetime.date(2026, 12, 15))
        self.assertEqual(build_roadmap.loose_date("Nov 20 target", 2026), datetime.date(2026, 11, 20))
        self.assertEqual(build_roadmap.loose_date("December 1, 2027", 2026), datetime.date(2027, 12, 1))

    def test_yearless_month_before_quarter_bumps_to_next_year(self):
        q4 = datetime.date(2026, 10, 1)
        self.assertEqual(
            build_roadmap.loose_date("January 15", 2026, q4),
            datetime.date(2027, 1, 15),
            "Q4 'Jan 15' is next January, not dropped history",
        )
        self.assertEqual(
            build_roadmap.loose_date("Jan 15 target", 2026, q4),
            datetime.date(2027, 1, 15),
        )
        self.assertEqual(
            build_roadmap.loose_date("Nov 20 target", 2026, q4),
            datetime.date(2026, 11, 20),
            "still inside the quarter keeps the quarter year",
        )
        self.assertEqual(
            build_roadmap.loose_date("January 15, 2026", 2026, q4),
            datetime.date(2026, 1, 15),
            "an explicit year is never bumped",
        )

    def test_not_a_date(self):
        self.assertIsNone(build_roadmap.loose_date("TBD", 2026))
        self.assertIsNone(build_roadmap.loose_date("13/40/26", 2026))
        self.assertIsNone(build_roadmap.loose_date("Planning in progress", 2026))


class TentativeTest(unittest.TestCase):
    def test_unparsed_heading_with_a_date_is_tentative(self):
        issue = {"key": "TPMO-1401", "fields": {"description": "h2. Scope\nx\nh2. Customer Zero Date\n12/15/26 (tentative to be confirmed by Eng)\nh2. GA Date\nTBD"}}
        slots = {"c0": {"date": None}, "eap": {"date": None}, "ga": {"date": None}}
        out = build_roadmap.tentative_milestones(issue, slots, 2026)
        self.assertEqual(list(out), ["c0"])
        self.assertEqual(out["c0"]["date"], "2026-12-15")

    def test_firm_date_wins(self):
        issue = {"key": "K", "fields": {"description": "h2. Customer Zero Date\n12/15/26"}}
        self.assertEqual(build_roadmap.tentative_milestones(issue, {"c0": {"date": "2026-12-01"}}, 2026), {})


class BuildTest(unittest.TestCase):
    def setUp(self):
        self.data = load_plan()
        self.caps = [c for i in self.data["initiatives"] for c in i["capabilities"]]
        self.first = self.caps[0]["key"]

    def test_solutions_notes_and_today(self):
        raw = raw_for(self.data, labels={self.first: ["solution-carbon", "solution-unknown"]})
        notes = {"notes": [{"key": self.first, "note": "EAP Nov 30", "by": "A Person", "on": "2026-10-15"}]}
        warnings = []
        out = build_roadmap.build(self.data, raw, notes=notes, today=datetime.date(2026, 10, 19), warn=warnings.append, catalog=CATALOG)
        init = next(i for i in out["initiatives"] if any(c["key"] == self.first for c in i["capabilities"]))
        cap = next(c for c in init["capabilities"] if c["key"] == self.first)
        self.assertEqual(cap["solutions"], ["carbon"])
        self.assertEqual(init["solutions"], ["carbon"])
        self.assertEqual(out["solution_catalog"]["solutions"], {"carbon": {"name": "Carbon", "group": "Sustainability"}})
        self.assertEqual(out["solution_catalog"]["groups"], CATALOG["groups"])
        self.assertTrue(any("solution-unknown" in w for w in warnings))
        self.assertEqual(out["notes"][0]["note"], "EAP Nov 30")
        self.assertEqual(out["today"], "2026-10-19")
        self.assertIsNone(out["changes"], "no baseline and no extra changes means no changes slide")
        self.assertNotIn("solutions", self.caps[0], "the input is not modified")

    def test_diff_against_the_plan(self):
        baseline = copy.deepcopy(self.data)
        baseline["generated"] = "2026-10-12"
        removed = baseline["initiatives"][0]["capabilities"][-1]
        dated = baseline["initiatives"][0]["capabilities"][0]
        dated["milestones"]["ga"] = {"date": "2026-11-30"}
        dated["status"] = "Scoping"
        current = copy.deepcopy(self.data)
        current["initiatives"][0]["capabilities"] = [c for c in current["initiatives"][0]["capabilities"] if c["key"] != removed["key"]]
        current["initiatives"][0]["capabilities"].append(dict(removed, key="TPMO-NEW", name="Brand new"))
        current["initiatives"][0]["capabilities"][0]["milestones"]["ga"] = {"date": "2026-12-31"}
        current["initiatives"][0]["capabilities"][0]["status"] = "In Progress"
        notes = {"changes": [{"kind": "OWNER", "name": "Team", "text": "moved", "by": "A Person", "on": "2026-10-15"}]}
        out = build_roadmap.build(current, raw_for(current), baseline=baseline, notes=notes)
        graded = {(c["kind"], c["key"]): c["grade"] for c in out["change_candidates"]}
        self.assertEqual(graded[("ADDED", "TPMO-NEW")], "critical")
        self.assertEqual(graded[("REMOVED", removed["key"])], "critical")
        self.assertEqual(graded[("SLIPPED", dated["key"])], "critical")
        self.assertEqual(graded[("STATUS", dated["key"])], "minor", "a status move is not critical")
        slip = next(c for c in out["change_candidates"] if c["kind"] == "SLIPPED")
        self.assertEqual(slip["text"], "GA Nov 30 → Dec 31 (+31 days)")
        self.assertEqual(slip["source"], "plan snapshot Oct 12", "a snapshot diff says it came from the snapshot")
        self.assertEqual([c["source"] for c in out["changes"]], ["A Person, 2026-10-15"],
                         "only confirmed lines reach the slide, with their source")
        self.assertEqual(out["changes_since"], "2026-10-12", "the snapshot date is the default plan date")

    def test_date_grades(self):
        def run(old_ga, new_ga, generated="2026-10-12"):
            baseline = dict(copy.deepcopy(self.data), generated=generated)
            current = copy.deepcopy(self.data)
            baseline["initiatives"][0]["capabilities"][0]["milestones"]["ga"] = {"date": old_ga}
            current["initiatives"][0]["capabilities"][0]["milestones"]["ga"] = {"date": new_ga}
            out = build_roadmap.build(current, raw_for(current), baseline=baseline)
            return [(c["kind"], c["grade"]) for c in out["change_candidates"]]
        self.assertEqual(run("2026-12-01", "2026-12-04"), [("DATE", "minor")], "under a week is minor")
        self.assertEqual(run("2026-12-31", "2026-11-15"), [("PULLED IN", "critical")])
        self.assertEqual(run("2026-10-20", "2025-10-20"), [("DATE", "verify")], "a year into the past is a likely typo")
        self.assertEqual(run(None, "2026-11-15"), [("DATED", "critical")])
        self.assertEqual(run("2026-11-15", None), [("DATE REMOVED", "critical")])

    def test_ask_changes(self):
        ask = lambda key, status, need="2026-12-15", pillar="Frameworks", l2="TPMO-94": {
            "key": key, "row": 1, "asking_pillar": pillar, "l2_key": l2, "l2_name": "Audit Logs", "status": status, "need_by": need, "ask": "Do %s: detail" % key}
        baseline = dict(copy.deepcopy(self.data), asks={"inbound": [
            ask("A-1", "In Discussion"), ask("A-2", "In Discussion"), ask("A-4", "Committed"), ask("A-5", "Committed", "2026-11-01"), ask("A-6", "New")], "outbound": []})
        current = dict(copy.deepcopy(self.data), asks={"inbound": [
            ask("A-1", "Committed"), ask("A-2", "Committed"), ask("A-3", "Committed", None),
            ask("A-4", "Needs Scoping"), ask("A-5", "Committed", "2026-12-01"), ask("A-6", "In Discussion")], "outbound": []})
        out = build_roadmap.build(current, raw_for(current), baseline=baseline, today=datetime.date(2026, 10, 19))
        snap = [c for c in out["change_candidates"] if "plan snapshot" in c["source"]]
        rows = {c["kind"]: c for c in snap if c["grade"] == "critical"}
        self.assertEqual(rows["COMMITTED"]["key"], "A-1 · A-2 · A-3", "new commitments are one line per pillar")
        self.assertEqual(rows["COMMITTED"]["text"], "Now committed, need-by Dec 15; 1 undated")
        self.assertEqual(rows["DROPPED"]["key"], "A-4")
        self.assertEqual(rows["NEED-BY MOVED"]["text"], "Need-by Nov 1 → Dec 1")
        minor = [c for c in snap if c["grade"] == "minor"]
        self.assertEqual([(c["key"], c["text"]) for c in minor], [("A-6", "New → In Discussion")])

    def test_unsourced_manual_change_stays_off(self):
        warnings = []
        out = build_roadmap.build(self.data, raw_for(self.data), notes={"changes": [{"kind": "OWNER", "text": "moved"}]}, warn=warnings.append)
        self.assertIsNone(out["changes"])
        self.assertIn("no source", warnings[0])

    def test_nothing_confirmed_means_no_slide(self):
        out = build_roadmap.build(self.data, raw_for(self.data), baseline=dict(copy.deepcopy(self.data), generated="2026-10-12"))
        self.assertEqual([c for c in out["change_candidates"] if "plan snapshot" in c["source"]], [])
        self.assertIsNone(out["changes"])


class GuardsTest(unittest.TestCase):
    def setUp(self):
        self.data = load_plan()

    def test_baseline_from_another_quarter_is_refused(self):
        baseline = dict(copy.deepcopy(self.data), quarter="2026 Q3")
        with self.assertRaisesRegex(ValueError, "quarter"):
            build_roadmap.build(self.data, raw_for(self.data), baseline=baseline)

    def test_baseline_without_asks_lists_no_ask_changes(self):
        baseline = copy.deepcopy(self.data)
        baseline.pop("asks", None)
        current = dict(copy.deepcopy(self.data), asks={"inbound": [{"key": "A-1", "row": 1, "asking_pillar": "Frameworks", "l2_key": "TPMO-94", "status": "Committed"}], "outbound": []})
        out = build_roadmap.build(current, raw_for(current), baseline=baseline)
        self.assertEqual([c for c in out["change_candidates"] if "plan snapshot" in c["source"] and c["kind"] == "ASK"], [])

    def test_a_capability_released_this_quarter_comes_back_as_done(self):
        data = copy.deepcopy(self.data)
        init = data["initiatives"][0]
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": init["key"], "key": "TPMO-SHIPPED", "name": "Shipped", "status": "Done"})
        raw = raw_for(data)
        raw["initiatives"][0]["capabilities"].append({"key": "TPMO-SHIPPED", "fields": {
            "summary": "Shipped", "status": {"name": "Done"}, "description": "h2. Scope\nx", "customfield_39725": "2026-10-09"}})
        out = build_roadmap.build(data, raw, baseline=copy.deepcopy(dict(data, initiatives=[
            dict(i, capabilities=i["capabilities"] + ([{"key": "TPMO-SHIPPED", "name": "Shipped", "status": "In Progress", "milestones": {"ga": {"date": "2026-10-09"}}}] if i is init else []))
            for i in data["initiatives"]])), today=datetime.date(2026, 10, 19))
        shipped = next(c for c in out["initiatives"][0]["capabilities"] if c["key"] == "TPMO-SHIPPED")
        self.assertEqual(shipped["status"], "Done")
        self.assertEqual(shipped["solutions"], [], "a released L2 is read for Solutions like any other")
        kinds = [(c["kind"], c["key"]) for c in out["change_candidates"]]
        self.assertIn(("RELEASED", "TPMO-SHIPPED"), kinds)
        self.assertNotIn(("REMOVED", "TPMO-SHIPPED"), kinds)

    def test_a_release_left_out_by_request_stays_off(self):
        data = copy.deepcopy(self.data)
        init = data["initiatives"][0]
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": init["key"], "key": "TPMO-SHIPPED", "name": "Shipped", "status": "Done"})
        raw = raw_for(data)
        raw["exclude"] = [{"key": "TPMO-SHIPPED", "reason": "old work closed late"}]
        raw["initiatives"][0]["capabilities"].append({"key": "TPMO-SHIPPED", "fields": {
            "summary": "Shipped", "status": {"name": "Done"}, "description": "h2. Scope\nx", "customfield_39725": "2026-10-09"}})
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19))
        keys = [c["key"] for i in out["initiatives"] for c in i["capabilities"]]
        self.assertNotIn("TPMO-SHIPPED", keys)

    def test_closed_with_a_future_date_is_not_a_release(self):
        data = copy.deepcopy(self.data)
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": data["initiatives"][0]["key"], "key": "TPMO-X", "name": "Closed out", "status": "Closed"})
        raw = raw_for(data)
        raw["initiatives"][0]["capabilities"].append({"key": "TPMO-X", "fields": {
            "summary": "Closed out", "status": {"name": "Closed"}, "description": "", "customfield_39725": "2026-12-31"}})
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19))
        self.assertNotIn("TPMO-X", [c["key"] for i in out["initiatives"] for c in i["capabilities"]])

    def test_old_release_is_not_re_added(self):
        data = copy.deepcopy(self.data)
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": data["initiatives"][0]["key"], "key": "TPMO-OLD", "name": "Old", "status": "Done"})
        raw = raw_for(data)
        raw["initiatives"][0]["capabilities"].append({"key": "TPMO-OLD", "fields": {
            "summary": "Old", "status": {"name": "Done"}, "description": "", "customfield_39725": "2026-06-30"}})
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19))
        self.assertNotIn("TPMO-OLD", [c["key"] for i in out["initiatives"] for c in i["capabilities"]])

    def test_shipped_l2_under_dropped_l1_is_rebuilt(self):
        """When the plan parse drops a Done L1, its quarter-shipped L2s still show
        and a baseline diff grades them RELEASED, not REMOVED."""
        data = copy.deepcopy(self.data)
        dropped_key = "TPMO-DONE-L1"
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": dropped_key, "key": "TPMO-SHIPPED", "name": "Shipped under done L1", "status": "Done"})
        data.setdefault("excluded", {}).setdefault("initiatives_by_status", []).append(
            {"key": dropped_key, "name": "Completed Initiative", "status": "Done"})
        raw = raw_for(data)
        raw["initiatives"].append({
            "key": dropped_key,
            "fields": {
                "summary": "Completed Initiative",
                "status": {"name": "Done"},
                "description": "h2. Vision\nShipped work.",
            },
            "capabilities": [{
                "key": "TPMO-SHIPPED",
                "fields": {
                    "summary": "Shipped under done L1",
                    "status": {"name": "Done"},
                    "description": "h2. Scope\nx",
                    "customfield_39725": "2026-10-09",
                    "labels": ["solution-carbon"],
                },
            }],
        })
        baseline = copy.deepcopy(data)
        baseline["initiatives"] = baseline["initiatives"] + [{
            "key": dropped_key,
            "name": "Completed Initiative",
            "status": "In Progress",
            "color": 3,
            "owned": True,
            "vision": None,
            "vision_raw": "Shipped work.",
            "capabilities": [{
                "key": "TPMO-SHIPPED",
                "name": "Shipped under done L1",
                "status": "In Progress",
                "milestones": {"ga": {"date": "2026-10-09"}},
            }],
        }]
        out = build_roadmap.build(
            data, raw, baseline=baseline, today=datetime.date(2026, 10, 19), catalog=CATALOG)
        rebuilt = next(i for i in out["initiatives"] if i["key"] == dropped_key)
        self.assertEqual([c["key"] for c in rebuilt["capabilities"]], ["TPMO-SHIPPED"])
        self.assertEqual(rebuilt["capabilities"][0]["status"], "Done")
        self.assertEqual(rebuilt["capabilities"][0]["solutions"], ["carbon"])
        kinds = [(c["kind"], c["key"]) for c in out["change_candidates"]]
        self.assertIn(("RELEASED", "TPMO-SHIPPED"), kinds)
        self.assertNotIn(("REMOVED", "TPMO-SHIPPED"), kinds)


class LabelsFetchTest(unittest.TestCase):
    def test_fetched_without_labels_is_not_untagged(self):
        data = load_plan()
        raw = raw_for(data)
        first = raw["initiatives"][0]["capabilities"][0]
        first["fields"]["labels"] = []
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19), catalog=CATALOG)
        keys = [c["key"] for i in data["initiatives"] for c in i["capabilities"]]
        self.assertEqual(set(out["labels_unfetched"]), set(keys) - {first["key"]})

    def test_released_capability_gets_its_solutions(self):
        data = load_plan()
        init = data["initiatives"][0]
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": init["key"], "key": "TPMO-SHIPPED", "name": "Shipped", "status": "Done"})
        raw = raw_for(data)
        raw["initiatives"][0]["capabilities"].append({"key": "TPMO-SHIPPED", "fields": {
            "summary": "Shipped", "status": {"name": "Done"}, "description": "", "customfield_39725": "2026-10-09",
            "labels": ["solution-carbon"]}})
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19), catalog=CATALOG)
        shipped = next(c for c in out["initiatives"][0]["capabilities"] if c["key"] == "TPMO-SHIPPED")
        self.assertEqual(shipped["solutions"], ["carbon"])
        self.assertIn("carbon", out["initiatives"][0]["solutions"])


class ChangeCandidatesTest(unittest.TestCase):
    """What changed is proposed from dated evidence, then confirmed by the user."""

    def setUp(self):
        self.data = load_plan()
        self.keys = [c["key"] for i in self.data["initiatives"] for c in i["capabilities"]]

    def raw(self, **by_key):
        raw = raw_for(self.data)
        for init in raw["initiatives"]:
            for cap in init["capabilities"]:
                cap["fields"].update(by_key.get(cap["key"], {}))
        return raw

    def build(self, raw, notes=None, since="2026-10-12"):
        warnings = []
        out = build_roadmap.build(self.data, raw, notes=notes, since=since, today=datetime.date(2026, 10, 19),
                                  warn=warnings.append, catalog=CATALOG)
        return out, warnings

    def test_jira_offers_only_created_and_resolved_capabilities(self):
        a, b, c = self.keys[:3]
        raw = self.raw(**{
            a: {"created": "2026-10-14T09:00:00.000+0000"},
            b: {"resolutiondate": "2026-10-16T10:00:00.000+0000"},
            c: {"statuscategorychangedate": "2026-10-13T10:00:00.000+0000", "created": "2026-01-02T00:00:00.000+0000",
                "customfield_24320": "[2026-10-17] GA moves to Jan 15."},
        })
        out, _ = self.build(raw)
        found = {(x["kind"], x["key"]): x for x in out["change_candidates"]}
        self.assertEqual(sorted(found), sorted([("ADDED", a), ("RELEASED", b)]),
                         "status moves and Status Updates are too granular to propose")
        self.assertEqual(found[("ADDED", a)]["source"], "Jira: created Oct 14")
        self.assertEqual(found[("RELEASED", b)]["source"], "Jira: resolved Oct 16")
        self.assertIsNone(out["changes"], "candidates alone never make the slide")

    def test_open_asks_near_their_need_by_are_offered_from_todays_sheet(self):
        self.data["asks"] = {"inbound": [
            {"key": "A-1", "row": 1, "asking_pillar": "Frameworks", "status": "In Discussion", "need_by": "2026-11-30", "ask": "Do A: detail"},
            {"key": "A-2", "row": 2, "asking_pillar": "Frameworks", "status": "Committed", "need_by": "2026-10-01", "ask": "Do B"},
            {"key": "A-3", "row": 3, "asking_pillar": "Frameworks", "status": "Committed", "need_by": "2026-12-01", "ask": "Do C"},
            {"key": "A-4", "row": 4, "asking_pillar": "Frameworks", "status": "In Discussion", "need_by": "2027-02-01", "ask": "Do D"},
        ], "outbound": []}
        out, _ = self.build(raw_for(self.data))
        asks = {x["key"]: x for x in out["change_candidates"] if x["kind"] == "ASK"}
        self.assertEqual(sorted(asks), ["A-1", "A-2"])
        self.assertEqual(asks["A-1"]["text"], "Still In Discussion, needed by Nov 30")
        self.assertEqual((asks["A-2"]["grade"], asks["A-2"]["source"]), ("critical", "P&T asks list (today)"))

    def test_the_plan_date_asks_sheet_is_diffed_against_todays(self):
        ask = lambda key, status, need="2026-12-15": {"key": key, "row": 1, "asking_pillar": "Frameworks",
                                                      "l2_key": "TPMO-94", "l2_name": "Audit Logs", "status": status,
                                                      "need_by": need, "ask": "Do %s: detail" % key}
        plan_asks = {"asks": {"inbound": [ask("A-1", "In Discussion"), ask("A-2", "Committed"),
                                          ask("A-3", "Committed", "2026-11-01"), ask("A-9", "In Discussion")], "outbound": []}}
        self.data["asks"] = {"inbound": [ask("A-1", "Committed"), ask("A-2", "Needs Scoping"),
                                         ask("A-3", "Committed", "2026-12-01"), ask("A-4", "In Discussion")], "outbound": []}
        out = build_roadmap.build(self.data, raw_for(self.data), since="2026-10-12", plan_asks=plan_asks,
                                  today=datetime.date(2026, 10, 19), catalog=CATALOG)
        got = {(x["kind"], x["key"]): x for x in out["change_candidates"]}
        self.assertEqual(got[("COMMITTED", "A-1")]["text"], "In Discussion → Committed, need-by Dec 15",
                         "a single ask says what it moved from")
        self.assertEqual(got[("DROPPED", "A-2")]["grade"], "critical")
        self.assertEqual(got[("NEED-BY MOVED", "A-3")]["text"], "Need-by Nov 1 → Dec 1")
        self.assertEqual(got[("ASK", "A-4")]["text"], "New ask, In Discussion")
        self.assertEqual(got[("ASK", "A-9")]["text"], "No longer in the asks list")
        self.assertEqual(got[("COMMITTED", "A-1")]["source"], "Asks list, Oct 12 version vs today")
        self.assertEqual(got[("COMMITTED", "A-1")]["id"], "committed-a-1-asks")
        self.assertFalse(any("(today)" in x["source"] for x in out["change_candidates"]),
                         "with the plan-date copy there is no today-only fallback")

    def test_our_own_asks_of_other_pillars_are_compared_too(self):
        mine = lambda status: {"key": "INFSYS-1", "row": 7, "asking_pillar": "Data Foundation",
                               "dependent_pillar": "Platform Operations", "status": status, "need_by": None,
                               "ask": "Upgrade ironcore to 2.0.1"}
        self.data["asks"] = {"inbound": [], "outbound": [mine("Committed")]}
        out = build_roadmap.build(self.data, raw_for(self.data), since="2026-10-16",
                                  plan_asks={"asks": {"inbound": [], "outbound": [mine("In Discussion")]}},
                                  today=datetime.date(2026, 10, 20), catalog=CATALOG)
        (c,) = [x for x in out["change_candidates"] if x["key"] == "INFSYS-1"]
        self.assertEqual((c["kind"], c["name"], c["text"]),
                         ("COMMITTED", "We need from Platform Operations · Upgrade ironcore to 2.0.1",
                          "In Discussion → Committed, no need-by date"))

    def test_an_ask_without_a_ticket_is_matched_by_content_not_row(self):
        row = lambda n: {"key": None, "row": n, "asking_pillar": "Financial Reporting", "l2_key": "TPMO-33",
                         "status": "Committed", "need_by": None, "ask": "This, as well as the other MER L2s"}
        self.data["asks"] = {"inbound": [row(6)], "outbound": []}
        out = build_roadmap.build(self.data, raw_for(self.data), since="2026-10-16",
                                  plan_asks={"asks": {"inbound": [row(8)], "outbound": []}},
                                  today=datetime.date(2026, 10, 20), catalog=CATALOG)
        self.assertEqual([x for x in out["change_candidates"] if "Asks list" in x["source"]], [],
                         "the same ask on another row is not dropped and re-added")

    def test_the_plan_snapshot_does_not_repeat_ask_changes(self):
        ask = {"key": "A-1", "row": 1, "asking_pillar": "Frameworks", "status": "Committed", "need_by": "2026-12-15", "ask": "Do A"}
        baseline = dict(copy.deepcopy(self.data), generated="2026-10-12", asks={"inbound": [], "outbound": []})
        self.data["asks"] = {"inbound": [ask], "outbound": []}
        out = build_roadmap.build(self.data, raw_for(self.data), baseline=baseline,
                                  plan_asks={"asks": {"inbound": [], "outbound": []}},
                                  today=datetime.date(2026, 10, 19), catalog=CATALOG)
        self.assertEqual([x["source"] for x in out["change_candidates"] if x["key"] == "A-1"],
                         ["Asks list, Oct 12 version vs today"])

    def test_only_confirmed_candidates_and_sourced_lines_reach_the_slide(self):
        a, b = self.keys[:2]
        raw = self.raw(**{a: {"created": "2026-10-14T09:00:00.000+0000"},
                          b: {"resolutiondate": "2026-10-13T10:00:00.000+0000"}})
        first, _ = self.build(raw)
        ids = {(x["kind"], x["key"]): x["id"] for x in first["change_candidates"]}
        notes = {"changes": [
            {"candidate": ids[("ADDED", a)]},
            {"candidate": ids[("RELEASED", b)], "text": "Shipped to all customers"},
            {"candidate": "made-up-id"},
            {"kind": "OWNER", "name": "Fact Repo", "text": "Moved to Data Foundations", "by": "A Person", "on": "2026-10-15"},
        ]}
        out, warnings = self.build(raw, notes=notes)
        self.assertEqual([(x["kind"], x["text"], x["source"]) for x in out["changes"]], [
            ("ADDED", "New capability under %s" % self.data["initiatives"][0]["name"], "Jira: created Oct 14"),
            ("RELEASED", "Shipped to all customers", "Jira: resolved Oct 13"),
            ("OWNER", "Moved to Data Foundations", "A Person, 2026-10-15"),
        ])
        self.assertTrue(any("made-up-id" in w for w in warnings))

    def test_ids_are_stable_across_runs(self):
        raw = self.raw(**{self.keys[0]: {"created": "2026-10-14T09:00:00.000+0000"}})
        self.assertEqual(self.build(raw)[0]["change_candidates"], self.build(raw)[0]["change_candidates"])

    def test_no_plan_date_means_no_candidates(self):
        out, _ = self.build(self.raw(**{self.keys[0]: {"created": "2026-10-14T09:00:00.000+0000"}}), since=None)
        self.assertEqual((out["change_candidates"], out["changes_since"]), ([], None))


class PlatformTest(unittest.TestCase):
    def setUp(self):
        self.data = load_plan()
        self.keys = [c["key"] for i in self.data["initiatives"] for c in i["capabilities"]]

    def build(self, labels, catalog=CATALOG):
        warnings = []
        out = build_roadmap.build(self.data, raw_for(self.data, labels=labels), today=datetime.date(2026, 10, 19),
                                  warn=warnings.append, catalog=catalog)
        caps = {c["key"]: c for i in out["initiatives"] for c in i["capabilities"]}
        return out, caps, warnings

    def test_platform_label_is_a_grey_solution_outside_the_groups(self):
        out, caps, warnings = self.build({self.keys[0]: ["solution-platform"], self.keys[1]: ["solution-carbon"]})
        self.assertEqual(caps[self.keys[0]]["solutions"], ["platform"])
        self.assertEqual(warnings, [], "solution-platform is not an unknown label")
        self.assertEqual(out["solution_catalog"]["solutions"]["platform"], {"name": "Platform", "group": "Platform"})
        self.assertNotIn("Platform", out["solution_catalog"]["groups"])
        self.assertIn("platform", next(i for i in out["initiatives"] if any(c["key"] == self.keys[0] for c in i["capabilities"]))["solutions"])

    def test_platform_with_specific_solutions_is_flagged(self):
        _, caps, warnings = self.build({self.keys[0]: ["solution-platform", "solution-carbon"]})
        self.assertEqual(caps[self.keys[0]]["solutions"], ["platform", "carbon"])
        self.assertTrue(any(self.keys[0] in w and "on its own" in w for w in warnings), warnings)

    def test_tagging_most_of_the_catalog_suggests_platform(self):
        catalog = {"groups": ["G"], "solutions": [{"id": "s%d" % n, "name": "S%d" % n, "group": "G"} for n in range(6)]}
        _, _, warnings = self.build({self.keys[0]: ["solution-s%d" % n for n in range(4)], self.keys[1]: ["solution-s0", "solution-s1"]},
                                    catalog=catalog)
        broad = [w for w in warnings if "picks Platform" in w]
        self.assertEqual(len(broad), 1, warnings)
        self.assertIn(self.keys[0], broad[0])


class CliTest(unittest.TestCase):
    def run_cli(self, data, raw, notes=None):
        with tempfile.TemporaryDirectory() as d:
            paths = {n: os.path.join(d, n) for n in ("pillar_data.json", "jira_raw.json", "roadmap_data.json", "roadmap_notes.json")}
            with open(paths["pillar_data.json"], "w") as f:
                json.dump(data, f)
            with open(paths["jira_raw.json"], "w") as f:
                json.dump(raw, f)
            extra = []
            if notes is not None:
                with open(paths["roadmap_notes.json"], "w") as f:
                    json.dump(notes, f)
                extra = ["--notes", paths["roadmap_notes.json"]]
            run = subprocess.run(
                [sys.executable, os.path.join(SCRIPTS, "build_roadmap.py"), paths["pillar_data.json"], paths["jira_raw.json"], paths["roadmap_data.json"], "--today", "2026-10-19"] + extra,
                capture_output=True, text=True,
            )
            self.assertEqual(run.returncode, 0, run.stderr)
            with open(paths["roadmap_data.json"]) as f:
                return run.stderr, json.load(f)

    def test_tells_unfetched_labels_apart_from_untagged(self):
        data = load_plan()
        stderr, _ = self.run_cli(data, raw_for(data))
        self.assertIn("fetched without `labels`", stderr)
        self.assertNotIn("warning: no Solutions on", stderr)
        keys = [c["key"] for i in data["initiatives"] for c in i["capabilities"]]
        stderr, _ = self.run_cli(data, raw_for(data, labels={k: [] for k in keys}))
        self.assertIn("warning: no Solutions on", stderr)
        self.assertIn("no capability is tagged yet", stderr)
        self.assertNotIn("fetched without `labels`", stderr)

    def test_untagged_warning_asks_platform_or_specific(self):
        data = load_plan()
        keys = [c["key"] for i in data["initiatives"] for c in i["capabilities"]]
        labels = {k: [] for k in keys}
        labels[keys[0]] = ["solution-platform"]
        stderr, _ = self.run_cli(data, raw_for(data, labels=labels))
        self.assertIn("(1 Platform)", stderr)
        untagged = next(line for line in stderr.splitlines() if line.startswith("warning: no Solutions on"))
        self.assertNotIn(keys[0] + ",", untagged)
        self.assertIn("80%", untagged)
        self.assertIn("one or two", untagged)
        self.assertIn("Never tick every Solution", untagged)

    def test_lists_candidates_for_the_user_to_confirm(self):
        data = load_plan()
        key = data["initiatives"][0]["capabilities"][0]["key"]
        raw = raw_for(data)
        raw["initiatives"][0]["capabilities"][0]["fields"]["created"] = "2026-10-14T09:00:00.000+0000"
        with tempfile.TemporaryDirectory() as d:
            paths = {n: os.path.join(d, n) for n in ("pillar_data.json", "jira_raw.json", "roadmap_data.json")}
            for name, value in (("pillar_data.json", data), ("jira_raw.json", raw)):
                with open(paths[name], "w") as f:
                    json.dump(value, f)
            run = subprocess.run(
                [sys.executable, os.path.join(SCRIPTS, "build_roadmap.py"), paths["pillar_data.json"], paths["jira_raw.json"],
                 paths["roadmap_data.json"], "--since", "2026-10-12", "--today", "2026-10-19"],
                capture_output=True, text=True,
            )
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn("change candidates since 2026-10-12: 1", run.stderr)
        self.assertIn("candidate added-%s [critical] ADDED %s" % (key.lower(), key), run.stderr)
        self.assertIn("What changed slide: none confirmed, so no slide", run.stderr)

    def test_writes_roadmap_data(self):
        data = load_plan()
        keys = [c["key"] for i in data["initiatives"] for c in i["capabilities"]]
        stderr, out = self.run_cli(data, raw_for(data, labels={keys[0]: ["solution-sec-reporting"]}))
        self.assertEqual(out["today"], "2026-10-19")
        self.assertIn("1 tagged with Solutions", stderr)
        self.assertEqual(out["solution_catalog"]["solutions"]["sec-sedar"]["name"], "SEC/SEDAR",
                         "the older solution-sec-reporting label counts as its category")


class CapabilityGroupTest(unittest.TestCase):
    @staticmethod
    def issue(description):
        return {"key": "TPMO-1", "fields": {"description": description}}

    def test_reads_first_line_of_the_section(self):
        got = build_roadmap.capability_group(self.issue("h2. Scope\nx\nh2. Capability Group\n  * Agentic   Filings. \nmore\nh2. Engineering Lead\nA"))
        self.assertEqual(got, {"label": "Agentic Filings", "key": "agentic filings"})

    def test_no_group_when_missing_blank_or_placeholder(self):
        for desc in (None, "", "h2. Scope\nx", "h2. Capability Group\n\nh2. Engineering Lead\nA",
                     "h2. Capability Group\nN/A", "h2. Capability Group\nTBD.", "h2. Capability Group\n[Optional hint]"):
            self.assertIsNone(build_roadmap.capability_group(self.issue(desc)), desc)
        self.assertIsNone(build_roadmap.capability_group(None))

    def test_label_is_capped_and_match_ignores_case(self):
        got = build_roadmap.capability_group(self.issue("h2. Capability Group\n" + "A" * 80))
        self.assertEqual(len(got["label"]), 60)
        a = build_roadmap.capability_group(self.issue("h2. Capability Group\nAgentic Filings"))
        b = build_roadmap.capability_group(self.issue("h2. Capability Group\nagentic filings"))
        self.assertEqual(a["key"], b["key"])

    def test_build_sets_group_on_each_capability(self):
        data = load_plan()
        cap = data["initiatives"][0]["capabilities"][0]
        raw = {"initiatives": [{"key": data["initiatives"][0]["key"], "capabilities": [
            {"key": cap["key"], "fields": {"labels": [], "description": "h2. Capability Group\nShared Feature"}}]}]}
        out = build_roadmap.build(data, raw, catalog=CATALOG, today=datetime.date(2026, 10, 19))
        self.assertEqual(out["initiatives"][0]["capabilities"][0]["group"]["label"], "Shared Feature")
        self.assertIsNone(out["initiatives"][0]["capabilities"][1]["group"])


class ReviewFixesTest(unittest.TestCase):
    """Fixes from the PR review: ownership of a rebuilt L1, "Mon YYYY" dates,
    hedged four-digit dates, Previously Committed, merged candidates, the
    sibling-skill contract."""

    def test_rebuilt_host_l1_follows_the_pillar_label(self):
        data = load_plan()
        data["label"] = "sm"
        host = "TPMO-HOST"
        data.setdefault("excluded", {}).setdefault("capabilities_by_status", []).append(
            {"initiative": host, "key": "TPMO-SHIP", "name": "Shipped", "status": "Done"})
        raw = raw_for(data)
        raw["initiatives"].append({
            "key": host,
            "fields": {"summary": "Another team", "status": {"name": "Done"}, "labels": ["other"], "description": ""},
            "capabilities": [{"key": "TPMO-SHIP", "fields": {
                "summary": "Shipped", "status": {"name": "Done"}, "description": "",
                "customfield_39725": "2026-10-09", "labels": []}}]})
        out = build_roadmap.build(data, raw, today=datetime.date(2026, 10, 19), catalog=CATALOG)
        rebuilt = next(i for i in out["initiatives"] if i["key"] == host)
        self.assertFalse(rebuilt["owned"], "a host L1 without the pillar label is not the pillar's own")

    def test_month_and_year_is_not_read_as_a_day(self):
        qs = datetime.date(2026, 10, 1)
        self.assertEqual(build_roadmap.loose_date("Nov 2026", 2026, qs), datetime.date(2026, 11, 30))
        self.assertEqual(build_roadmap.loose_date("Dec 2026", 2026, qs), datetime.date(2026, 12, 31))
        self.assertEqual(build_roadmap.loose_date("February 2027", 2026, qs), datetime.date(2027, 2, 28))
        self.assertEqual(build_roadmap.loose_date("Nov 20, 2026", 2026, qs), datetime.date(2026, 11, 20))
        self.assertEqual(build_roadmap.loose_date("Nov 20 target", 2026, qs), datetime.date(2026, 11, 20))

    def test_hedged_four_digit_date_is_marked_tentative(self):
        issue = {"key": "TPMO-1", "fields": {"description": "h2. GA Date\n12/15/2026 (tentative, pending legal)\n"}}
        slots = {"ga": {"date": "2026-12-15"}}
        got = build_roadmap.tentative_milestones(issue, slots, 2026)
        self.assertEqual(got["ga"]["date"], "2026-12-15")
        self.assertTrue(got["ga"]["hedged"])
        firm = {"key": "TPMO-1", "fields": {"description": "h2. GA Date\n2026-12-15\n"}}
        self.assertEqual(build_roadmap.tentative_milestones(firm, slots, 2026), {})
        target = {"key": "TPMO-1", "fields": {"description": "h2. GA Date\nDec 15, 2026 target\n"}}
        self.assertTrue(build_roadmap.tentative_milestones(target, slots, 2026)["ga"]["hedged"])

    def test_previously_committed_is_still_committed(self):
        ask = lambda status: {"key": "A-1", "row": 1, "asking_pillar": "Frameworks", "l2_key": "TPMO-94",
                              "l2_name": "Audit", "status": status, "need_by": "2026-12-15", "ask": "Do it"}
        data = load_plan()
        data["asks"] = {"inbound": [ask("Previously Committed")], "outbound": []}
        plan_asks = {"asks": {"inbound": [ask("Committed")], "outbound": []}}
        out = build_roadmap.build(data, raw_for(data), since="2026-10-12", plan_asks=plan_asks,
                                  today=datetime.date(2026, 10, 19), catalog=CATALOG)
        self.assertNotIn("DROPPED", [c["kind"] for c in out["change_candidates"]])

    def test_same_added_found_twice_is_one_candidate_with_both_sources(self):
        data = load_plan()
        cap = data["initiatives"][0]["capabilities"][0]
        raw = raw_for(data)
        for i in raw["initiatives"]:
            for c in i["capabilities"]:
                if c["key"] == cap["key"]:
                    c["fields"]["created"] = "2026-10-14T09:00:00.000+0000"
        baseline = copy.deepcopy(data)
        for i in baseline["initiatives"]:
            i["capabilities"] = [c for c in i["capabilities"] if c["key"] != cap["key"]]
        out = build_roadmap.build(data, raw, baseline=baseline, since="2026-10-12",
                                  today=datetime.date(2026, 10, 19), catalog=CATALOG)
        added = [c for c in out["change_candidates"] if c["kind"] == "ADDED" and c["key"] == cap["key"]]
        self.assertEqual(len(added), 1)
        self.assertIn("Jira", added[0]["source"])
        self.assertIn("plan snapshot", added[0]["source"])

    def test_sibling_skill_exposes_what_this_skill_uses(self):
        for name in ("split_sections", "normalize_heading", "pick", "_owned", "_description_of", "build_initiative",
                     "build_capability", "quarter_end", "parse_quarter", "BROWSE_BASE", "C0_NAMES", "EAP_NAMES", "GA_NAMES"):
            self.assertTrue(hasattr(build_roadmap.parse_jira, name), "pillar-proposed-roadmap parse_jira.%s" % name)


if __name__ == "__main__":
    unittest.main()
