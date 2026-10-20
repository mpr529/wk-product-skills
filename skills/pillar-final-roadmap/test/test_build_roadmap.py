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

PLAN_FIXTURE = os.path.join(HERE, "..", "..", "pillar-quarterly-plan", "test", "fixtures", "pillar_data_sustainability_2026q4.json")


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

    def test_rollup_is_most_used_first(self):
        caps = [{"solutions": ["carbon"]}, {"solutions": ["esef-reporting", "carbon"]}, {"solutions": ["sec-reporting"]}, {}]
        self.assertEqual(build_roadmap.rollup_solutions(caps, CATALOG), ["carbon", "sec-reporting", "esef-reporting"])

    def test_bundled_catalog_matches_the_dashboard_shape(self):
        catalog = build_roadmap.load_catalog()
        ids = [s["id"] for s in catalog["solutions"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(s["group"] in catalog["groups"] for s in catalog["solutions"]))


class LooseDateTest(unittest.TestCase):
    def test_two_digit_year_and_month_name(self):
        self.assertEqual(build_roadmap.loose_date("12/15/26 (tentative)", 2026), datetime.date(2026, 12, 15))
        self.assertEqual(build_roadmap.loose_date("Nov 20 target", 2026), datetime.date(2026, 11, 20))
        self.assertEqual(build_roadmap.loose_date("December 1, 2027", 2026), datetime.date(2027, 12, 1))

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
        graded = {(c["kind"], c["key"]): c["grade"] for c in out["changes"]}
        self.assertEqual(graded[("ADDED", "TPMO-NEW")], "critical")
        self.assertEqual(graded[("REMOVED", removed["key"])], "critical")
        self.assertEqual(graded[("SLIPPED", dated["key"])], "critical")
        self.assertEqual(graded[("STATUS", dated["key"])], "minor", "a status move is not critical")
        slip = next(c for c in out["changes"] if c["kind"] == "SLIPPED")
        self.assertEqual(slip["text"], "GA Nov 30 → Dec 31 (+31 days)")
        self.assertEqual(slip["source"], "Jira")
        self.assertEqual(out["changes"][-1]["source"], "A Person, 2026-10-15", "user-stated lines carry their source")
        self.assertEqual(out["baseline_generated"], "2026-10-12")

    def test_date_grades(self):
        def run(old_ga, new_ga, generated="2026-10-12"):
            baseline = dict(copy.deepcopy(self.data), generated=generated)
            current = copy.deepcopy(self.data)
            baseline["initiatives"][0]["capabilities"][0]["milestones"]["ga"] = {"date": old_ga}
            current["initiatives"][0]["capabilities"][0]["milestones"]["ga"] = {"date": new_ga}
            out = build_roadmap.build(current, raw_for(current), baseline=baseline)
            return [(c["kind"], c["grade"]) for c in out["changes"]]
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
        out = build_roadmap.build(current, raw_for(current), baseline=baseline)
        rows = {c["kind"]: c for c in out["changes"] if c["grade"] == "critical"}
        self.assertEqual(rows["COMMITTED"]["key"], "A-1 · A-2 · A-3", "new commitments are one line per pillar")
        self.assertEqual(rows["COMMITTED"]["text"], "Now committed, need-by Dec 15; 1 undated")
        self.assertEqual(rows["DROPPED"]["key"], "A-4")
        self.assertEqual(rows["NEED-BY MOVED"]["text"], "Need-by Nov 1 → Dec 1")
        minor = [c for c in out["changes"] if c["grade"] == "minor"]
        self.assertEqual([(c["key"], c["text"]) for c in minor], [("A-6", "New → In Discussion")])

    def test_unsourced_manual_change_stays_off(self):
        warnings = []
        out = build_roadmap.build(self.data, raw_for(self.data), notes={"changes": [{"kind": "OWNER", "text": "moved"}]}, warn=warnings.append)
        self.assertIsNone(out["changes"])
        self.assertIn("no source", warnings[0])

    def test_no_changes_is_an_empty_list(self):
        out = build_roadmap.build(self.data, raw_for(self.data), baseline=copy.deepcopy(self.data))
        self.assertEqual(out["changes"], [])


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
        self.assertEqual([c for c in out["changes"] if c["kind"] == "ASK"], [])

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
        kinds = [(c["kind"], c["key"]) for c in out["changes"]]
        self.assertIn(("RELEASED", "TPMO-SHIPPED"), kinds)
        self.assertNotIn(("REMOVED", "TPMO-SHIPPED"), kinds)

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


class CliTest(unittest.TestCase):
    def run_cli(self, data, raw):
        with tempfile.TemporaryDirectory() as d:
            paths = {n: os.path.join(d, n) for n in ("pillar_data.json", "jira_raw.json", "roadmap_data.json")}
            with open(paths["pillar_data.json"], "w") as f:
                json.dump(data, f)
            with open(paths["jira_raw.json"], "w") as f:
                json.dump(raw, f)
            run = subprocess.run(
                [sys.executable, os.path.join(SCRIPTS, "build_roadmap.py"), paths["pillar_data.json"], paths["jira_raw.json"], paths["roadmap_data.json"], "--today", "2026-10-19"],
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

    def test_writes_roadmap_data(self):
        data = load_plan()
        keys = [c["key"] for i in data["initiatives"] for c in i["capabilities"]]
        stderr, out = self.run_cli(data, raw_for(data, labels={keys[0]: ["solution-sec-reporting"]}))
        self.assertEqual(out["today"], "2026-10-19")
        self.assertIn("1 tagged with Solutions", stderr)
        self.assertEqual(out["solution_catalog"]["solutions"]["sec-reporting"]["name"], "SEC Reporting")


if __name__ == "__main__":
    unittest.main()
