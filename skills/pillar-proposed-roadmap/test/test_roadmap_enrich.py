"""parse_jira.py runs the roadmap enrichment, so pillar_data.json carries what the
roadmap rows draw: Solutions from solution-* labels, the Capability Group, and
loosely written dates as tentative."""
import contextlib
import copy
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import parse_jira  # noqa: E402

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "jira_raw_sustainability_2026q4.json"


def run(raw):
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp) / "raw.json", Path(tmp) / "out.json"
        src.write_text(json.dumps(raw), encoding="utf-8")
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            assert parse_jira.main(["parse_jira.py", str(src), str(out)]) == 0
        return json.loads(out.read_text(encoding="utf-8")), err.getvalue()


class EnrichThroughParse(unittest.TestCase):
    def setUp(self):
        self.raw = json.loads(FIXTURE.read_text(encoding="utf-8"))

    def caps(self, data):
        return {c["key"]: c for i in data["initiatives"] for c in i["capabilities"]}

    def test_labels_become_solutions_and_roll_up(self):
        raw = copy.deepcopy(self.raw)
        for init in raw["initiatives"]:
            for cap in init["capabilities"]:
                cap["fields"]["labels"] = ["sm", "solution-carbon"]
        data, err = run(raw)
        caps = self.caps(data)
        self.assertTrue(caps)
        self.assertTrue(all(c["solutions"] == ["carbon"] for c in caps.values()))
        self.assertIn("carbon", data["solution_catalog"]["solutions"])
        self.assertTrue(all(i["solutions"] == ["carbon"] for i in data["initiatives"] if i["capabilities"]))
        self.assertEqual(data["labels_unfetched"], [])
        self.assertIn("capabilities tagged", err)

    def test_no_labels_fetched_is_reported_not_called_untagged(self):
        raw = copy.deepcopy(self.raw)
        for init in raw["initiatives"]:
            for cap in init["capabilities"]:
                cap["fields"].pop("labels", None)
        data, err = run(raw)
        self.assertTrue(data["labels_unfetched"])
        self.assertIn("labels were not fetched", err)
        self.assertTrue(all(c["solutions"] == [] for c in self.caps(data).values()))

    def test_every_capability_gets_group_and_tentative(self):
        data, _ = run(copy.deepcopy(self.raw))
        for cap in self.caps(data).values():
            self.assertIn("group", cap)
            self.assertIn("tentative", cap)


if __name__ == "__main__":
    unittest.main()
