"""Unit tests for parse_jira.py (stdlib only)."""

import contextlib
import copy
import datetime
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import parse_jira as pj


class TestSplitSections(unittest.TestCase):
    def test_splits_h2_and_h3_headings(self):
        desc = "lead in\r\nh2. Vision\r\nbe the thing\r\nh3. Scope\r\ndo the work\r\n"
        preamble, sections = pj.split_sections(desc)
        self.assertEqual(preamble, "lead in")
        self.assertEqual(sections["vision"], "be the thing")
        self.assertEqual(sections["scope"], "do the work")

    def test_no_headings_is_all_preamble(self):
        preamble, sections = pj.split_sections("just a paragraph")
        self.assertEqual(preamble, "just a paragraph")
        self.assertEqual(sections, {})

    def test_empty_description(self):
        self.assertEqual(pj.split_sections(""), ("", {}))
        self.assertEqual(pj.split_sections(None), ("", {}))

    def test_heading_lookup_is_case_insensitive(self):
        _, sections = pj.split_sections("h2. Customer Zero Date\n2026-08-31")
        self.assertEqual(sections["customer zero date"], "2026-08-31")

    def test_h4_is_not_a_heading(self):
        _, sections = pj.split_sections("h2. Scope\nh4. Nope\nbody")
        self.assertEqual(sections["scope"], "h4. Nope\nbody")

    def test_heading_marker_mid_line_is_not_a_heading(self):
        preamble, sections = pj.split_sections("see h2. Vision for details\nh2. Real\nbody")
        self.assertNotIn("vision for details", sections)
        self.assertIn("see h2. Vision for details", preamble)

    def test_duplicate_heading_keeps_first_occurrence(self):
        preamble, sections = pj.split_sections("h2. Scope\nfirst body\nh2. Scope\nsecond body")
        self.assertEqual(sections["scope"], "first body")


class TestPick(unittest.TestCase):
    def test_returns_first_match_in_order(self):
        sections = {"scope": "s", "amplify overview": "a"}
        self.assertEqual(pj.pick(sections, ["Scope", "Amplify Overview"]), "s")

    def test_falls_through_to_later_name(self):
        sections = {"amplify overview": "a"}
        self.assertEqual(pj.pick(sections, ["Scope", "Amplify Overview"]), "a")

    def test_skips_empty_sections(self):
        sections = {"scope": "   ", "amplify overview": "a"}
        self.assertEqual(pj.pick(sections, ["Scope", "Amplify Overview"]), "a")

    def test_returns_none_when_nothing_matches(self):
        self.assertIsNone(pj.pick({}, ["Scope"]))


class TestSlots(unittest.TestCase):
    def test_l1_vision_uses_vision_section_only(self):
        preamble, sections = pj.split_sections("h2. Vision\nv\nh2. Scope\ns")
        self.assertEqual(pj.l1_vision(preamble, sections), "v")

    # SINGLE-NARRATIVE MODEL (Workiva/tpm-utility-apps PR #574): an L1 carries
    # Vision and nothing else, an L2 carries Scope and nothing else. The
    # retired `Amplify Overview` / `Overview` / `Customer Outcome` lookups and
    # the L2 preamble fallback are gone on purpose — a ticket still on the old
    # template must warn, not silently borrow text.

    def test_l1_has_no_scope_lookup_at_all(self):
        self.assertFalse(hasattr(pj, "l1_scope"))
        self.assertFalse(hasattr(pj, "L1_SCOPE_NAMES"))

    def test_l2_has_no_vision_lookup_at_all(self):
        self.assertFalse(hasattr(pj, "l2_vision"))
        self.assertFalse(hasattr(pj, "L2_VISION_NAMES"))

    def test_l1_vision_is_exactly_one_lookup_name(self):
        self.assertEqual(pj.L1_VISION_NAMES, ["Vision"])

    def test_l2_scope_is_exactly_one_lookup_name(self):
        self.assertEqual(pj.L2_SCOPE_NAMES, ["Scope"])

    def test_l1_vision_ignores_amplify_overview(self):
        preamble, sections = pj.split_sections("h2. Amplify Overview\nao")
        self.assertIsNone(pj.l1_vision(preamble, sections))

    def test_l2_scope_ignores_amplify_overview_and_customer_outcome(self):
        preamble, sections = pj.split_sections(
            "pre\nh3. Customer Outcome\nco\nh2. Amplify Overview\nao"
        )
        self.assertIsNone(pj.l2_scope(preamble, sections))

    def test_l2_scope_wins_over_amplify_overview_when_both_present(self):
        preamble, sections = pj.split_sections("h2. Amplify Overview\nao\nh2. Scope\ns")
        self.assertEqual(pj.l2_scope(preamble, sections), "s")

    def test_l2_scope_does_not_fall_back_to_the_preamble(self):
        preamble, sections = pj.split_sections("pre text\nh2. Blockers\nnone")
        self.assertEqual(preamble, "pre text")
        self.assertIsNone(pj.l2_scope(preamble, sections))

    def test_l2_scope_returns_none_when_absent(self):
        preamble, sections = pj.split_sections("pre")
        self.assertIsNone(pj.l2_scope(preamble, sections))

    def test_l1_vision_with_an_empty_body_resolves_to_nothing(self):
        preamble, sections = pj.split_sections("h2. Vision\nh2. Amplify Overview\nao")
        self.assertIsNone(pj.l1_vision(preamble, sections))


Q4_2026 = (2026, 4)


class TestParseQuarter(unittest.TestCase):
    def test_space_form(self):
        self.assertEqual(pj.parse_quarter("2026 Q4"), (2026, 4))

    def test_dash_form(self):
        self.assertEqual(pj.parse_quarter("2026-Q4"), (2026, 4))

    def test_reversed_form(self):
        self.assertEqual(pj.parse_quarter("Q1 2027"), (2027, 1))

    def test_rejects_garbage(self):
        with self.assertRaises(ValueError):
            pj.parse_quarter("next quarter")

    def test_rejects_out_of_range_quarter(self):
        with self.assertRaises(ValueError):
            pj.parse_quarter("2026 Q5")


class TestQuarterEnd(unittest.TestCase):
    """Test quarter_end function for all quarters and leap years."""

    def test_q1_quarter_end(self):
        # Q1 ends on March 31
        self.assertEqual(pj.quarter_end(2026, 1), datetime.date(2026, 3, 31))

    def test_q2_quarter_end(self):
        # Q2 ends on June 30
        self.assertEqual(pj.quarter_end(2026, 2), datetime.date(2026, 6, 30))

    def test_q3_quarter_end(self):
        # Q3 ends on September 30
        self.assertEqual(pj.quarter_end(2026, 3), datetime.date(2026, 9, 30))

    def test_q4_quarter_end(self):
        # Q4 ends on December 31
        self.assertEqual(pj.quarter_end(2026, 4), datetime.date(2026, 12, 31))

    def test_q1_leap_year(self):
        # 2028 is a leap year; Q1 still ends on March 31
        self.assertEqual(pj.quarter_end(2028, 1), datetime.date(2028, 3, 31))


class TestNormalizeDate(unittest.TestCase):
    def test_full_iso_date(self):
        slot, warning = pj.normalize_date("2026-08-31", Q4_2026)
        self.assertEqual(slot["date"], "2026-08-31")
        self.assertEqual(slot["display"], "Aug 31, 2026")
        self.assertEqual(slot["precision"], "day")
        self.assertIsNone(warning)

    def test_quarter_form_maps_to_quarter_end(self):
        slot, warning = pj.normalize_date("2026-Q4", Q4_2026)
        self.assertEqual(slot["date"], "2026-12-31")
        self.assertEqual(slot["display"], "2026 Q4")
        self.assertEqual(slot["precision"], "quarter")
        self.assertIsNone(warning)

    def test_month_day_infers_target_quarter_year(self):
        slot, _ = pj.normalize_date("08-31", Q4_2026)
        self.assertEqual(slot["date"], "2026-08-31")
        self.assertEqual(slot["precision"], "month")

    def test_month_name_dates_are_read(self):
        # The form the Pillar-to-Pillar Asks list writes. Unambiguous whatever
        # the locale, so unlike MM/DD/YY it is accepted rather than warned.
        for raw in ("Nov 15, 2026", "November 15, 2026", "Nov. 15 2026", "november 15 2026"):
            with self.subTest(raw=raw):
                slot, warning = pj.normalize_date(raw, Q4_2026)
                self.assertEqual(slot["date"], "2026-11-15")
                self.assertEqual(slot["precision"], "day")
                self.assertIsNone(warning)

    def test_an_impossible_month_name_date_warns(self):
        slot, warning = pj.normalize_date("Nov 31, 2026", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertIn("impossible calendar date", warning)

    def test_a_word_that_is_not_a_month_is_not_a_date(self):
        slot, warning = pj.normalize_date("Smarch 3, 2026", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertIn("unparseable date", warning)

    def test_two_digit_year_is_still_refused(self):
        # Ambiguous by day/month order; see references/jira_field_map.md.
        slot, warning = pj.normalize_date("11/30/26", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertIn("unparseable date", warning)

    def test_yes_means_planned_tbd(self):
        slot, warning = pj.normalize_date("Yes", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertEqual(slot["display"], "Planned — TBD")
        self.assertIsNone(warning)

    def test_no_na_and_blank_are_em_dash(self):
        for raw in ("No", "N/A", "n/a", "", "   ", None):
            slot, warning = pj.normalize_date(raw, Q4_2026)
            self.assertIsNone(slot["date"], raw)
            self.assertEqual(slot["display"], "—", raw)
            self.assertIsNone(warning, raw)

    def test_hyphen_and_em_dash_are_em_dash(self):
        for raw in ("-", "—"):
            slot, warning = pj.normalize_date(raw, Q4_2026)
            self.assertIsNone(slot["date"], raw)
            self.assertEqual(slot["display"], "—", raw)
            self.assertIsNone(warning, raw)

    def test_unparseable_text_is_trimmed_and_warns(self):
        slot, warning = pj.normalize_date(
            "sometime after the security review lands", Q4_2026
        )
        self.assertIsNone(slot["date"])
        self.assertEqual(slot["display"], "sometime after the secu")
        self.assertEqual(len(slot["display"]), 23)
        self.assertIn("sometime", warning)

    def test_embedded_date_in_prose_is_found(self):
        slot, _ = pj.normalize_date("Target 2026-11-15 per plan", Q4_2026)
        self.assertEqual(slot["date"], "2026-11-15")

    def test_impossible_date_warns_rather_than_crashes(self):
        slot, warning = pj.normalize_date("2026-02-31", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertIsNotNone(warning)

    def test_impossible_mm_dd_in_non_leap_year(self):
        # 2026 is not a leap year; 02-29 is impossible
        slot, warning = pj.normalize_date("02-29", Q4_2026)
        self.assertIsNone(slot["date"])
        self.assertIsNotNone(warning)

    def test_impossible_mm_dd_in_leap_year(self):
        # 2028 is a leap year; 02-29 is valid
        slot, warning = pj.normalize_date("02-29", (2028, 4))
        self.assertEqual(slot["date"], "2028-02-29")
        self.assertEqual(slot["precision"], "month")
        self.assertIsNone(warning)

    def test_no_date_word_exact_match_not_substring(self):
        # "No firm date, targeting 2026-11-01" contains "no" but should
        # not match NO_DATE_WORDS because it's not an exact match
        slot, _ = pj.normalize_date("No firm date, targeting 2026-11-01", Q4_2026)
        self.assertEqual(slot["date"], "2026-11-01")

    def test_yes_word_exact_match_not_substring(self):
        # "Yes, targeting 2026-11-01" contains "yes" but should
        # not match YES_WORDS because it's not an exact match
        slot, _ = pj.normalize_date("Yes, targeting 2026-11-01", Q4_2026)
        self.assertEqual(slot["date"], "2026-11-01")

    def test_iso_date_with_hyphen_prefix(self):
        # ISO_DATE_RE uses \b, which is satisfied by a preceding hyphen
        # Pin the actual behavior: this should extract the date
        slot, _ = pj.normalize_date("-2026-08-31", Q4_2026)
        self.assertEqual(slot["date"], "2026-08-31")


class TestExtractLinks(unittest.TestCase):
    def test_classifies_wiki_link_by_label(self):
        links = pj.extract_links("[Product Brief|https://docs.example.com/a]")
        self.assertEqual(links["brief"]["label"], "Product Brief")
        self.assertEqual(links["brief"]["url"], "https://docs.example.com/a")
        self.assertIsNone(links["demo"])
        self.assertIsNone(links["prototype"])

    def test_classifies_each_category(self):
        desc = (
            "[PRD|https://x/1]\n"
            "[Walkthrough demo|https://x/2]\n"
            "[Figma prototype|https://x/3]"
        )
        links = pj.extract_links(desc)
        self.assertEqual(links["brief"]["url"], "https://x/1")
        self.assertEqual(links["demo"]["url"], "https://x/2")
        self.assertEqual(links["prototype"]["url"], "https://x/3")

    def test_first_match_per_category_wins(self):
        desc = "[First brief|https://x/1]\n[Second brief|https://x/2]"
        self.assertEqual(pj.extract_links(desc)["brief"]["url"], "https://x/1")

    def test_first_match_uses_document_order_across_link_syntaxes(self):
        desc = (
            "https://example.com/demo-first then "
            "[Demo second|https://example.com/demo-second]"
        )
        self.assertEqual(
            pj.extract_links(desc)["demo"]["url"],
            "https://example.com/demo-first",
        )

    def test_bare_url_classifies_on_the_url(self):
        links = pj.extract_links("see https://www.figma.com/file/abc for the flow")
        self.assertEqual(links["prototype"]["url"], "https://www.figma.com/file/abc")
        self.assertEqual(links["prototype"]["label"], "https://www.figma.com/file/abc")

    def test_unmatched_links_are_dropped(self):
        links = pj.extract_links("[RAID Log|https://x/raid]")
        self.assertEqual(links, {"brief": None, "demo": None, "prototype": None})

    def test_classification_is_case_insensitive(self):
        self.assertIsNotNone(pj.extract_links("[LOOM RECORDING|https://x/1]")["demo"])

    def test_trailing_punctuation_is_stripped_from_bare_urls(self):
        links = pj.extract_links("demo here: https://x/loom/abc.")
        self.assertEqual(links["demo"]["url"], "https://x/loom/abc")

    def test_empty_description(self):
        self.assertEqual(
            pj.extract_links(None), {"brief": None, "demo": None, "prototype": None}
        )

    def test_wiki_url_prefix_does_not_swallow_a_later_url(self):
        # Bug 1 regression: blanking the wiki URL via a global substring
        # replace corrupted a later, unrelated bare URL that merely started
        # with the same text (a prefix collision), dropping it entirely.
        links = pj.extract_links(
            "[Brief|https://x/1] and separately see https://x/123/demo for details"
        )
        self.assertEqual(links["brief"]["url"], "https://x/1")
        self.assertIsNotNone(links["demo"])
        self.assertEqual(links["demo"]["url"], "https://x/123/demo")

    def test_keyword_matching_is_word_boundary_anchored(self):
        # Bug 2 regression: substring keyword matching produced false
        # positives for words that merely contain a keyword.
        self.assertIsNone(pj.extract_links("[Democracy overview|https://x/1]")["demo"])
        self.assertEqual(pj.extract_links("[Democracy overview|https://x/1]"), {
            "brief": None, "demo": None, "prototype": None,
        })
        self.assertIsNone(
            pj.extract_links("[Mockingbird illustration|https://x/1]")["prototype"]
        )
        self.assertEqual(pj.extract_links("[Mockingbird illustration|https://x/1]"), {
            "brief": None, "demo": None, "prototype": None,
        })
        self.assertIsNone(pj.extract_links("[Debriefing notes|https://x/1]")["brief"])
        self.assertEqual(pj.extract_links("[Debriefing notes|https://x/1]"), {
            "brief": None, "demo": None, "prototype": None,
        })

    def test_keyword_matching_still_classifies_legitimate_labels(self):
        self.assertIsNotNone(pj.extract_links("[Product Brief|https://x/1]")["brief"])
        self.assertIsNotNone(pj.extract_links("[PRD|https://x/1]")["brief"])
        self.assertIsNotNone(pj.extract_links("[Loom demo|https://x/1]")["demo"])
        self.assertIsNotNone(pj.extract_links("[Figma prototype|https://x/1]")["prototype"])
        self.assertIsNotNone(pj.extract_links("[Walkthrough demo|https://x/1]")["demo"])
        links = pj.extract_links("see https://www.figma.com/file/abc for the flow")
        self.assertEqual(links["prototype"]["url"], "https://www.figma.com/file/abc")

    def test_multi_category_label_uses_brief_demo_prototype_precedence(self):
        # Gap 3: "Demo prototype walkthrough" matches both demo and
        # prototype keywords; LINK_KEYWORDS list order (brief > demo >
        # prototype) decides, so demo wins.
        links = pj.extract_links("[Demo prototype walkthrough|https://x/1]")
        self.assertEqual(links["demo"]["url"], "https://x/1")
        self.assertIsNone(links["prototype"])

    def test_trailing_paren_kept_when_it_balances_an_opening_paren(self):
        # Gap 4 regression: rstrip on trailing punctuation used to eat a
        # closing paren that was part of the URL itself.
        links = pj.extract_links(
            "[Figma prototype|https://www.figma.com/file/Example_(final)]"
        )
        self.assertEqual(
            links["prototype"]["url"], "https://www.figma.com/file/Example_(final)"
        )

    def test_trailing_stray_paren_without_matching_open_is_still_stripped(self):
        links = pj.extract_links("(see https://x/loom/abc)")
        self.assertEqual(links["demo"]["url"], "https://x/loom/abc")

    def test_same_url_as_wiki_link_and_standalone_repeat(self):
        # Gap 5: the wiki link's label wins; the standalone repeat is found
        # as a separate candidate but loses on first-match-wins.
        desc = "[Loom demo|https://x/loom/vid] and also see https://x/loom/vid again"
        links = pj.extract_links(desc)
        self.assertEqual(links["demo"]["label"], "Loom demo")
        self.assertEqual(links["demo"]["url"], "https://x/loom/vid")

    def test_bracket_url_with_no_label_is_treated_as_bare_url(self):
        # Gap 6: Jira's bracket auto-link form [https://...] has no pipe and
        # no label; it must not be silently dropped.
        links = pj.extract_links("see the recording [https://x/loom/abc]")
        self.assertEqual(links["demo"]["label"], "https://x/loom/abc")
        self.assertEqual(links["demo"]["url"], "https://x/loom/abc")

    def test_underscore_label_classifies_as_prototype(self):
        # Regression: underscore-separated labels like Design_Mockup_Final
        # should classify based on keywords even though _ is a word character
        # in Python's re module. Lookaround anchors treat _ as a separator.
        links = pj.extract_links("[Design_Mockup_Final|https://x/1]")
        self.assertEqual(links["prototype"]["label"], "Design_Mockup_Final")
        self.assertEqual(links["prototype"]["url"], "https://x/1")
        self.assertIsNone(links["brief"])
        self.assertIsNone(links["demo"])

    def test_underscore_url_slug_classifies_as_demo(self):
        # Regression: underscore-separated URL slugs like demo_video_v2
        # should classify when there is no label (label = URL).
        links = pj.extract_links("see https://x/demo_video_v2 for reference")
        self.assertEqual(links["demo"]["label"], "https://x/demo_video_v2")
        self.assertEqual(links["demo"]["url"], "https://x/demo_video_v2")
        self.assertIsNone(links["brief"])
        self.assertIsNone(links["prototype"])

    def test_prd_with_underscore_classifies_as_brief(self):
        # Regression: prd_doc underscore label should classify as brief.
        links = pj.extract_links("[prd_doc|https://x/1]")
        self.assertEqual(links["brief"]["label"], "prd_doc")
        self.assertEqual(links["brief"]["url"], "https://x/1")
        self.assertIsNone(links["demo"])
        self.assertIsNone(links["prototype"])

    def test_false_positive_democracy_still_returns_none(self):
        # Regression: ensure lookaround anchors still block false positives.
        # "Democracy" contains "demo" but should not match.
        links = pj.extract_links("[Democracy overview|https://x/1]")
        self.assertEqual(links, {"brief": None, "demo": None, "prototype": None})

    def test_false_positive_mockingbird_still_returns_none(self):
        # Regression: "Mockingbird" contains "mock" but should not match.
        links = pj.extract_links("[Mockingbird illustration|https://x/1]")
        self.assertEqual(links, {"brief": None, "demo": None, "prototype": None})

    def test_false_positive_debriefing_still_returns_none(self):
        # Regression: "Debriefing" contains "brief" but should not match.
        links = pj.extract_links("[Debriefing notes|https://x/1]")
        self.assertEqual(links, {"brief": None, "demo": None, "prototype": None})

    def test_hyphenated_label_still_classifies(self):
        # Regression: ensure hyphen adjacency still works as a separator.
        links = pj.extract_links("[Mockup-v2 design|https://x/1]")
        self.assertEqual(links["prototype"]["label"], "Mockup-v2 design")
        self.assertEqual(links["prototype"]["url"], "https://x/1")
        self.assertIsNone(links["brief"])
        self.assertIsNone(links["demo"])


def _issue(key, summary, status, description="", **fields):
    payload = {"summary": summary, "status": {"name": status}, "description": description}
    payload.update(fields)
    return {"key": key, "fields": payload}


class TestBuildPillarData(unittest.TestCase):
    def _raw(self, initiatives):
        return {"pillar": "Intelligence", "quarter": "2026 Q4", "initiatives": initiatives}

    def test_includes_eligible_initiative_with_eligible_capability(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress", "h2. Vision\nv\nh2. Scope\ns"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Agent Studio", "In Progress",
                        "h2. Amplify Overview\nao\nh2. Scope\ncs\nh2. Customer Zero Date\n2026-08-31\nh2. Beta\nN/A",
                        customfield_39724="2026-10-15",
                        customfield_39725="2026-12-31",
                    )
                ],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["pillar"], "Intelligence")
        self.assertEqual(data["quarter"], "2026 Q4")
        self.assertEqual(data["months"], ["Oct", "Nov", "Dec"])
        self.assertEqual(len(data["initiatives"]), 1)
        init = data["initiatives"][0]
        self.assertEqual(init["url"], "https://jira.atl.workiva.net/browse/TPMO-30")
        self.assertEqual(init["vision_raw"], "v")
        self.assertIsNone(init["vision"])
        # An initiative carries no scope at all under the single-narrative model.
        self.assertNotIn("scope", init)
        self.assertNotIn("scope_raw", init)
        cap = init["capabilities"][0]
        # The capability's Scope wins over its retired Amplify Overview.
        self.assertEqual(cap["scope_raw"], "cs")
        self.assertIsNone(cap["scope"])
        # A capability carries no vision at all.
        self.assertNotIn("vision", cap)
        self.assertNotIn("vision_raw", cap)
        self.assertEqual(cap["milestones"]["c0"]["date"], "2026-08-31")
        self.assertEqual(cap["milestones"]["eap"]["date"], "2026-10-15")
        self.assertEqual(cap["milestones"]["ga"]["date"], "2026-12-31")
        self.assertIsNone(cap["milestones"]["beta"]["date"])

    def test_custom_field_beats_description_heading_for_eap(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Agent Studio", "In Progress",
                        "h2. EAP Date\n2026-01-01",
                        customfield_39724="2026-10-15",
                    )
                ],
            )
        ])
        cap = pj.build_pillar_data(raw)["initiatives"][0]["capabilities"][0]
        self.assertEqual(cap["milestones"]["eap"]["date"], "2026-10-15")

    def test_excludes_initiative_by_status(self):
        raw = self._raw([
            dict(
                _issue("TPMO-99", "Old Thing", "Closed"),
                capabilities=[_issue("TPMO-100", "Cap", "In Progress")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["initiatives"], [])
        self.assertEqual(data["excluded"]["initiatives_by_status"][0]["key"], "TPMO-99")

    def test_excludes_initiative_with_no_eligible_capabilities(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[_issue("TPMO-485", "Shipped", "Done")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["initiatives"], [])
        self.assertEqual(
            data["excluded"]["initiatives_no_capabilities"][0]["key"], "TPMO-30"
        )
        self.assertEqual(data["excluded"]["capabilities_by_status"][0]["key"], "TPMO-485")

    def test_capability_with_no_eap_or_ga_is_recorded_without_dates(self):
        # It draws NO bar on the plan, so the coverage slide is the only thing
        # keeping it honest — but it still gets a detail card, which is why it also
        # stays under its initiative in `initiatives`. Both halves asserted here,
        # because deleting either one is the plausible "cleanup" mistake.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Dated Cap", "In Progress",
                        customfield_39725="2026-12-31",
                    ),
                    _issue("TPMO-404", "Undated Cap", "Scoping"),
                ],
            )
        ])
        data = pj.build_pillar_data(raw)

        undated = data["excluded"]["capabilities_without_dates"]
        self.assertEqual(
            [e["key"] for e in undated], ["TPMO-404"],
            "only the capability with neither an EAP nor a GA date belongs here",
        )
        self.assertEqual(undated[0]["name"], "Undated Cap")
        self.assertEqual(undated[0]["status"], "Scoping")
        self.assertEqual(undated[0]["initiative"], "TPMO-30")

        # Dual presence: still under its initiative, so it still gets a detail card.
        keys = [c["key"] for c in data["initiatives"][0]["capabilities"]]
        self.assertEqual(keys, ["TPMO-403", "TPMO-404"])

    def test_capability_with_only_an_eap_date_is_not_undated(self):
        # Either milestone alone is enough to draw a bar. C0 and Beta are NOT —
        # they never place a bar, so a capability carrying only those is undated.
        for field, expect_undated in (
            ({"customfield_39724": "2026-10-15"}, False),  # EAP
            ({"customfield_39725": "2026-12-31"}, False),  # GA
            ({"description": "h2. Customer Zero Date\n2026-10-01"}, True),  # C0 only
            ({"description": "h2. Beta\n2026-10-01"}, True),  # Beta only
        ):
            with self.subTest(field=field):
                raw = self._raw([
                    dict(
                        _issue("TPMO-30", "AI Platform", "In Progress"),
                        capabilities=[
                            dict(_issue("TPMO-403", "Cap", "In Progress"), **{})
                        ],
                    )
                ])
                cap_fields = raw["initiatives"][0]["capabilities"][0]["fields"]
                cap_fields.update(field)
                data = pj.build_pillar_data(raw)
                undated = data["excluded"]["capabilities_without_dates"]
                self.assertEqual(bool(undated), expect_undated, undated)

    def test_capabilities_without_dates_is_always_present_even_when_empty(self):
        # Renderers read this key with no guard, so it must exist on every parse.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Cap", "In Progress", customfield_39725="2026-12-31"
                    )
                ],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["capabilities_without_dates"], [])

    def test_initiative_whose_every_capability_is_undated_still_renders(self):
        # It is NOT excluded — its capabilities are eligible by status, so it keeps
        # its detail slides. Its plan swimlane simply holds no bars.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue("TPMO-403", "Undated A", "Scoping"),
                    _issue("TPMO-404", "Undated B", "Discovery"),
                ],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(len(data["initiatives"]), 1)
        self.assertEqual(data["excluded"]["initiatives_no_capabilities"], [])
        self.assertEqual(
            [e["key"] for e in data["excluded"]["capabilities_without_dates"]],
            ["TPMO-403", "TPMO-404"],
        )

    def test_undated_capability_under_excluded_initiative_is_not_double_reported(self):
        # The initiative is gone, so the capability has no detail card and no bar;
        # it is already reported as an orphan. Reporting it twice would make the
        # coverage slide contradict itself about why it is missing.
        raw = self._raw([
            dict(
                _issue("TPMO-99", "Old Thing", "Closed"),
                capabilities=[_issue("TPMO-100", "Undated Orphan", "In Progress")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["capabilities_without_dates"], [])
        self.assertEqual(
            [e["key"] for e in data["excluded"]["capabilities_under_excluded_initiatives"]],
            ["TPMO-100"],
        )

    def test_eligible_statuses_include_not_started_and_on_hold(self):
        for status in (
            "In Progress",
            "Scoping",
            "Discovery",
            "Prioritized To Do",
            "Not Started",
            "On Hold",
        ):
            raw = self._raw([
                dict(
                    _issue("TPMO-30", "AI Platform", status),
                    capabilities=[_issue("TPMO-403", "Cap", status)],
                )
            ])
            self.assertEqual(len(pj.build_pillar_data(raw)["initiatives"]), 1, status)

    def test_color_index_cycles_by_initiative_order(self):
        raw = self._raw([
            dict(
                _issue("TPMO-%d" % n, "Init %d" % n, "In Progress"),
                capabilities=[_issue("TPMO-9%d" % n, "Cap", "In Progress")],
            )
            for n in range(5)
        ])
        colors = [init["color"] for init in pj.build_pillar_data(raw)["initiatives"]]
        self.assertEqual(colors, [0, 1, 2, 3, 0])

    def test_warnings_surface_unparseable_dates(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Cap", "In Progress",
                        "h2. Customer Zero Date\nwhenever infosec finishes",
                    )
                ],
            )
        ])
        warnings = pj.build_pillar_data(raw)["warnings"]
        self.assertTrue(any("TPMO-403" in w and "c0" in w for w in warnings))

    def test_rejects_bad_quarter(self):
        with self.assertRaises(ValueError):
            pj.build_pillar_data({"pillar": "X", "quarter": "soon", "initiatives": []})

    def test_active_capability_under_excluded_initiative_is_orphaned(self):
        # Finding 1 regression: an eligible capability under an ineligible
        # initiative used to vanish entirely (initiative excluded by status,
        # `continue` skipped the capability walk). It must now surface as an
        # orphan rather than disappear.
        raw = self._raw([
            dict(
                _issue("TPMO-99", "Old Thing", "Closed"),
                capabilities=[_issue("TPMO-100", "Cap", "In Progress")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["initiatives"], [])
        orphans = data["excluded"]["capabilities_under_excluded_initiatives"]
        self.assertEqual(len(orphans), 1)
        orphan = orphans[0]
        self.assertEqual(orphan["initiative"], "TPMO-99")
        self.assertEqual(orphan["initiative_status"], "Closed")
        self.assertEqual(orphan["key"], "TPMO-100")
        self.assertEqual(orphan["name"], "Cap")
        self.assertEqual(orphan["status"], "In Progress")

    def test_ineligible_capability_under_excluded_initiative_still_goes_to_capabilities_by_status(self):
        # A capability under an excluded initiative that is ALSO ineligible
        # must not be lost either — it belongs in the existing
        # capabilities_by_status bucket, not the new orphan bucket.
        raw = self._raw([
            dict(
                _issue("TPMO-99", "Old Thing", "Closed"),
                capabilities=[_issue("TPMO-101", "Shipped Cap", "Done")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["capabilities_under_excluded_initiatives"], [])
        by_status = data["excluded"]["capabilities_by_status"]
        self.assertEqual(len(by_status), 1)
        self.assertEqual(by_status[0]["key"], "TPMO-101")
        self.assertEqual(by_status[0]["initiative"], "TPMO-99")

    def test_orphan_key_always_present_when_empty(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[_issue("TPMO-403", "Cap", "In Progress")],
            )
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["capabilities_under_excluded_initiatives"], [])

    def test_build_pillar_data_does_not_mutate_input(self):
        # Finding 2: build_pillar_data must not mutate its raw argument.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress", "h2. Vision\nv\nh2. Scope\ns"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Agent Studio", "In Progress",
                        "h2. Customer Zero Date\n2026-08-31",
                        customfield_39724="2026-10-15",
                    )
                ],
            ),
            dict(
                _issue("TPMO-99", "Old Thing", "Closed"),
                capabilities=[_issue("TPMO-100", "Cap", "In Progress")],
            ),
        ])
        original = copy.deepcopy(raw)
        pj.build_pillar_data(raw)
        self.assertEqual(raw, original)

    def test_color_index_skips_excluded_initiatives(self):
        # Finding 3: color must cycle over included initiatives only, not
        # over all initiatives (including excluded ones) by loop position.
        raw = self._raw([
            dict(
                _issue("TPMO-1", "First", "In Progress"),
                capabilities=[_issue("TPMO-91", "Cap", "In Progress")],
            ),
            dict(
                _issue("TPMO-2", "Excluded", "Closed"),
                capabilities=[],
            ),
            dict(
                _issue("TPMO-3", "Second", "In Progress"),
                capabilities=[_issue("TPMO-93", "Cap", "In Progress")],
            ),
        ])
        colors = [init["color"] for init in pj.build_pillar_data(raw)["initiatives"]]
        self.assertEqual(colors, [0, 1])

    def test_months_for_each_quarter(self):
        # Finding 4: months is only ever tested for Q4; cover Q1-Q3 too.
        expected = {
            "2026 Q1": ["Jan", "Feb", "Mar"],
            "2026 Q2": ["Apr", "May", "Jun"],
            "2026 Q3": ["Jul", "Aug", "Sep"],
            "2026 Q4": ["Oct", "Nov", "Dec"],
        }
        for quarter_text, months in expected.items():
            raw = {"pillar": "X", "quarter": quarter_text, "initiatives": []}
            self.assertEqual(pj.build_pillar_data(raw)["months"], months, quarter_text)

    def test_excluded_capability_by_status_has_initiative_attribution(self):
        # Finding 5: capabilities_by_status entries must carry the parent
        # initiative's key under the "initiative" attribution key.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue("TPMO-403", "Cap", "In Progress"),
                    _issue("TPMO-485", "Shipped", "Done"),
                ],
            )
        ])
        data = pj.build_pillar_data(raw)
        by_status = data["excluded"]["capabilities_by_status"]
        self.assertEqual(len(by_status), 1)
        self.assertEqual(by_status[0]["initiative"], "TPMO-30")
        self.assertEqual(by_status[0]["key"], "TPMO-485")

    def test_multiple_bad_dates_each_warn_once_with_correct_slot(self):
        # Finding 6: several unparseable dates in one capability must each
        # produce exactly one warning naming the right issue key and slot,
        # with no duplicates or losses.
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[
                    _issue(
                        "TPMO-403", "Cap", "In Progress",
                        "h2. Customer Zero Date\nwhenever infosec finishes\n"
                        "h2. Beta\nsome day soon\n"
                        "h2. GA Date\nnot yet decided",
                    )
                ],
            )
        ])
        warnings = pj.build_pillar_data(raw)["warnings"]
        # v1.1.0: this capability also warns about its missing vision/scope, so
        # the count is scoped to date warnings. The "exactly one per slot, no
        # duplicates or losses" assertion below is the point of this test and is
        # unchanged.
        date_warnings = [w for w in warnings if "unparseable date" in w]
        self.assertEqual(len(date_warnings), 3)
        for slot in ("c0", "beta", "ga"):
            matching = [w for w in warnings if "TPMO-403" in w and (": %s —" % slot) in w]
            self.assertEqual(len(matching), 1, (slot, warnings))


class TestExcludeByRequest(unittest.TestCase):
    def _raw(self, exclude):
        raw = {
            "pillar": "Data Foundations",
            "quarter": "2026 Q4",
            "initiatives": [
                dict(
                    _issue("TPMO-240", "Non-Initiative", "In Progress", "h2. Vision\nv"),
                    capabilities=[
                        _issue("TPMO-993", "Snowflake Shared Table GA", "Not Started", "h2. Scope\ns"),
                        _issue("TPMO-1466", "CDC Modernization", "In Progress", "h2. Scope\ns"),
                    ],
                )
            ],
        }
        if exclude is not None:
            raw["exclude"] = exclude
        return raw

    def test_excluded_capability_is_dropped_and_listed_with_its_reason(self):
        data = pj.build_pillar_data(self._raw([{"key": "tpmo-993", "reason": "not relevant this quarter"}]))
        keys = [c["key"] for c in data["initiatives"][0]["capabilities"]]
        self.assertEqual(keys, ["TPMO-1466"])
        self.assertEqual(
            data["excluded"]["capabilities_by_request"],
            [{"initiative": "TPMO-240", "key": "TPMO-993", "name": "Snowflake Shared Table GA",
              "status": "Not Started", "reason": "not relevant this quarter"}],
        )
        # It is not double-counted as undated, and not as excluded by status.
        self.assertNotIn("TPMO-993", [c["key"] for c in data["excluded"]["capabilities_without_dates"]])
        self.assertEqual(data["excluded"]["capabilities_by_status"], [])

    def test_reason_survives_when_the_parent_initiative_is_excluded_by_status(self):
        # The by_request check used to run only inside the eligible-initiative
        # loop, so a capability the user asked to leave out lost the reason they
        # gave as soon as its L1 fell out on status: the coverage slide filed it
        # under the L1's status instead.
        raw = self._raw([{"key": "TPMO-993", "reason": "not relevant this quarter"}])
        raw["initiatives"][0]["fields"]["status"]["name"] = "Done"
        data = pj.build_pillar_data(raw)
        excluded = data["excluded"]
        self.assertEqual(
            excluded["capabilities_by_request"],
            [{"initiative": "TPMO-240", "key": "TPMO-993", "name": "Snowflake Shared Table GA",
              "status": "Not Started", "reason": "not relevant this quarter"}],
        )
        # And it is filed ONCE: not also under the parent's status buckets.
        for bucket in ("capabilities_by_status", "capabilities_under_excluded_initiatives"):
            self.assertNotIn("TPMO-993", [c["key"] for c in excluded[bucket]], bucket)
        # Its sibling still falls out under the excluded parent, as before.
        self.assertEqual(
            [c["key"] for c in excluded["capabilities_under_excluded_initiatives"]], ["TPMO-1466"]
        )

    def test_key_is_always_present(self):
        self.assertEqual(pj.build_pillar_data(self._raw(None))["excluded"]["capabilities_by_request"], [])

    def test_excluding_every_capability_drops_the_initiative_as_having_none(self):
        data = pj.build_pillar_data(self._raw([{"key": "TPMO-993"}, {"key": "TPMO-1466"}]))
        self.assertEqual(data["initiatives"], [])
        self.assertEqual([e["key"] for e in data["excluded"]["initiatives_no_capabilities"]], ["TPMO-240"])
        self.assertEqual({e["reason"] for e in data["excluded"]["capabilities_by_request"]}, {"left out by request"})


class TestOwnership(unittest.TestCase):
    """L1s the pillar does not own, which only host its L2s (reference.md "Work
    under other initiatives")."""

    def _raw(self, label="data_foundation", **extra):
        def init(key, name, labels, **flags):
            issue = dict(
                _issue(key, name, "In Progress", "h2. Vision\nv", labels=labels),
                capabilities=[_issue(key + "1", name + " cap", "In Progress", "h2. Scope\ns")],
            )
            issue.update(flags)
            return issue

        raw = {
            "pillar": "Data Foundations",
            "quarter": "2026 Q4",
            "initiatives": [
                init("TPMO-240", "Non-Initiative", []),
                init("TPMO-1270", "Analytics Repositories", ["Data_Foundation", "platform"]),
                init("TPMO-1436", "Optimize UX", ["ux"]),
                init("TPMO-35", "Structured Data", ["data_foundation"]),
            ],
        }
        if label is not None:
            raw["label"] = label
        raw.update(extra)
        return raw

    def _owned(self, data):
        return [(init["key"], init["owned"]) for init in data["initiatives"]]

    def test_owned_by_label_case_insensitively_and_own_l1s_first(self):
        data = pj.build_pillar_data(self._raw())
        self.assertEqual(
            self._owned(data),
            [("TPMO-1270", True), ("TPMO-35", True), ("TPMO-240", False), ("TPMO-1436", False)],
        )
        # Colours follow the new order: the pillar's own lanes take the first ones.
        self.assertEqual([init["color"] for init in data["initiatives"]], [0, 1, 2, 3])
        self.assertEqual(data["label"], "data_foundation")

    def test_no_label_means_every_l1_is_owned_in_jira_order(self):
        data = pj.build_pillar_data(self._raw(label=None))
        self.assertEqual(
            self._owned(data),
            [("TPMO-240", True), ("TPMO-1270", True), ("TPMO-1436", True), ("TPMO-35", True)],
        )
        self.assertIsNone(data["label"])

    def test_explicit_owned_flag_wins_over_the_label(self):
        raw = self._raw()
        raw["initiatives"][0]["owned"] = True  # TPMO-240, unlabelled
        raw["initiatives"][1]["owned"] = False  # TPMO-1270, labelled
        owned = dict(self._owned(pj.build_pillar_data(raw)))
        self.assertTrue(owned["TPMO-240"])
        self.assertFalse(owned["TPMO-1270"])

    def test_labels_not_fetched_is_never_read_as_unlabelled(self):
        raw = self._raw()
        del raw["initiatives"][2]["fields"]["labels"]  # TPMO-1436
        data = pj.build_pillar_data(raw)
        self.assertTrue(dict(self._owned(data))["TPMO-1436"])
        self.assertTrue(any("TPMO-1436: no labels field" in w for w in data["warnings"]))

    def test_nothing_owned_falls_back_to_all_owned_with_a_warning(self):
        data = pj.build_pillar_data(self._raw(label="sm"))
        self.assertTrue(all(owned for _, owned in self._owned(data)))
        self.assertTrue(any("no fetched initiative carries the pillar label 'sm'" in w for w in data["warnings"]))

    def test_own_l1_excluded_by_status_does_not_promote_the_hosts(self):
        raw = self._raw()
        for issue in raw["initiatives"]:
            if issue["key"] in ("TPMO-1270", "TPMO-35"):
                issue["fields"]["status"] = {"name": "Done"}
        data = pj.build_pillar_data(raw)
        self.assertEqual(self._owned(data), [("TPMO-240", False), ("TPMO-1436", False)])
        self.assertTrue(any("every initiative carrying 'data_foundation' is excluded" in w for w in data["warnings"]))

    def test_explicit_owned_false_everywhere_is_honoured(self):
        raw = self._raw(label=None)
        for issue in raw["initiatives"]:
            issue["owned"] = False
        data = pj.build_pillar_data(raw)
        self.assertTrue(all(not owned for _, owned in self._owned(data)))
        self.assertTrue(any('marked "owned": false' in w for w in data["warnings"]))

    def test_owned_as_a_string_is_read_and_anything_else_is_warned(self):
        raw = self._raw()
        raw["initiatives"][0]["owned"] = "True"  # TPMO-240
        raw["initiatives"][2]["owned"] = "maybe"  # TPMO-1436, falls back to its label
        data = pj.build_pillar_data(raw)
        owned = dict(self._owned(data))
        self.assertTrue(owned["TPMO-240"])
        self.assertFalse(owned["TPMO-1436"])
        self.assertTrue(any("TPMO-1436: \"owned\" is 'maybe'" in w for w in data["warnings"]))

    def test_a_host_l1_status_does_not_drop_our_l2s(self):
        raw = self._raw()
        raw["initiatives"][2]["fields"]["status"] = {"name": "Closed"}  # TPMO-1436, a host
        data = pj.build_pillar_data(raw)
        self.assertIn("TPMO-1436", [init["key"] for init in data["initiatives"]])
        self.assertEqual(data["excluded"]["initiatives_by_status"], [])
        self.assertTrue(any("TPMO-1436 Optimize UX is Closed, but it is not the pillar's own" in w for w in data["warnings"]))

    def test_an_l2_under_an_own_l1_and_a_host_is_shown_once_under_ours(self):
        raw = self._raw()
        shared = _issue("TPMO-777", "Shared", "In Progress", "h2. Scope\ns")
        raw["initiatives"][0]["capabilities"].append(copy.deepcopy(shared))  # TPMO-240, a host
        raw["initiatives"][3]["capabilities"].append(copy.deepcopy(shared))  # TPMO-35, ours
        data = pj.build_pillar_data(raw)
        parents = [init["key"] for init in data["initiatives"] if "TPMO-777" in [c["key"] for c in init["capabilities"]]]
        self.assertEqual(parents, ["TPMO-35"])
        self.assertTrue(any("TPMO-777 sits under TPMO-35 and TPMO-240" in w for w in data["warnings"]))

    def test_an_l2_under_two_own_l1s_is_left_as_it_was(self):
        raw = self._raw(label=None)
        shared = _issue("TPMO-777", "Shared", "In Progress", "h2. Scope\ns")
        raw["initiatives"][1]["capabilities"].append(copy.deepcopy(shared))
        raw["initiatives"][3]["capabilities"].append(copy.deepcopy(shared))
        data = pj.build_pillar_data(raw)
        self.assertEqual(sum("TPMO-777" in [c["key"] for c in i["capabilities"]] for i in data["initiatives"]), 2)

    def test_a_host_left_with_only_duplicates_is_dropped_and_reported(self):
        raw = self._raw()
        raw["initiatives"][0]["capabilities"] = copy.deepcopy(raw["initiatives"][3]["capabilities"])  # TPMO-240 holds only TPMO-35's L2
        data = pj.build_pillar_data(raw)
        self.assertNotIn("TPMO-240", [init["key"] for init in data["initiatives"]])
        self.assertIn("TPMO-240", [e["key"] for e in data["excluded"]["initiatives_no_capabilities"]])

    def test_layout_is_validated_and_passed_through(self):
        self.assertIsNone(pj.build_pillar_data(self._raw())["other_initiatives"])
        self.assertEqual(pj.build_pillar_data(self._raw(other_initiatives=" Inline "))["other_initiatives"], "inline")
        data = pj.build_pillar_data(self._raw(other_initiatives="sideways"))
        self.assertIsNone(data["other_initiatives"])
        self.assertTrue(any("other_initiatives 'sideways'" in w for w in data["warnings"]))

    def test_report_names_the_host_l1s_and_asks_for_a_layout(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw_path, out_path = Path(tmp) / "raw.json", Path(tmp) / "out.json"
            raw_path.write_text(json.dumps(self._raw()), encoding="utf-8")
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                self.assertEqual(pj.main(["parse_jira.py", str(raw_path), str(out_path)]), 0)
        report = err.getvalue()
        self.assertIn("other initiatives: 2 L1s are not the pillar's own", report)
        self.assertIn("TPMO-240 Non-Initiative, TPMO-1436 Optimize UX", report)
        self.assertIn("not chosen — ask the user", report)


class TestCustomerZero(unittest.TestCase):
    """C0 on the plan is opt-in (`show_c0`); US-style four-digit-year dates parse."""

    def test_us_date_with_a_four_digit_year(self):
        slot, warning = pj.normalize_date("12/15/2026", (2026, 4))
        self.assertEqual((slot["date"], slot["precision"], slot["display"]), ("2026-12-15", "day", "Dec 15, 2026"))
        self.assertIsNone(warning)

    def test_us_date_keeps_the_date_and_reports_trailing_text(self):
        slot, warning = pj.normalize_date("10/19/2026 (tentative, pending review)", (2026, 4))
        self.assertEqual(slot["date"], "2026-10-19")
        self.assertIn("the text after the date is not shown", warning)

    def test_impossible_us_date_warns_without_a_date(self):
        slot, warning = pj.normalize_date("2/30/2026", (2026, 4))
        self.assertIsNone(slot["date"])
        self.assertIn("impossible calendar date", warning)

    def _raw(self, **extra):
        cap = _issue("TPMO-2", "C0 only", "In Progress", "h2. Scope\ns\nh2. Customer Zero Date\n12/15/2026\n")
        raw = {
            "pillar": "Data Foundations",
            "quarter": "2026 Q4",
            "initiatives": [dict(_issue("TPMO-1", "Init", "In Progress", "h2. Vision\nv"), capabilities=[cap])],
        }
        raw.update(extra)
        return raw

    def test_a_c0_only_capability_counts_as_dated_only_when_c0_is_shown(self):
        off = pj.build_pillar_data(self._raw())
        self.assertIsNone(off["show_c0"])
        self.assertEqual([c["key"] for c in off["excluded"]["capabilities_without_dates"]], ["TPMO-2"])
        on = pj.build_pillar_data(self._raw(show_c0=True))
        self.assertTrue(on["show_c0"])
        self.assertEqual(on["excluded"]["capabilities_without_dates"], [])
        self.assertEqual(on["initiatives"][0]["capabilities"][0]["milestones"]["c0"]["date"], "2026-12-15")

    def test_show_c0_accepts_true_false_strings_and_warns_on_anything_else(self):
        self.assertFalse(pj.build_pillar_data(self._raw(show_c0="False"))["show_c0"])
        data = pj.build_pillar_data(self._raw(show_c0="sometimes"))
        self.assertIsNone(data["show_c0"])
        self.assertTrue(any("show_c0 'sometimes'" in w for w in data["warnings"]))

    def test_report_names_c0_capabilities_and_asks_for_a_choice(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw_path, out_path = Path(tmp) / "raw.json", Path(tmp) / "out.json"
            raw_path.write_text(json.dumps(self._raw()), encoding="utf-8")
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                self.assertEqual(pj.main(["parse_jira.py", str(raw_path), str(out_path)]), 0)
        self.assertIn("customer zero: 1 capabilities have a C0 date: TPMO-2. C0 on the plan: not chosen", err.getvalue())


class TestMain(unittest.TestCase):
    """Stdlib-only coverage of the CLI entry point (Finding 7)."""

    def _write_raw(self, path):
        raw = {
            "pillar": "Intelligence",
            "quarter": "2026 Q4",
            "initiatives": [
                dict(
                    _issue("TPMO-30", "AI Platform", "In Progress"),
                    capabilities=[_issue("TPMO-403", "Cap", "In Progress")],
                ),
                dict(
                    _issue("TPMO-99", "Old Thing", "Closed"),
                    capabilities=[_issue("TPMO-100", "Orphan Cap", "In Progress")],
                ),
            ],
        }
        with open(path, "w", encoding="utf-8") as handle:
            json.dump(raw, handle)

    def test_wrong_argument_count_returns_2(self):
        with mock.patch.object(sys, "argv", ["parse_jira.py", "only_one_arg"]):
            self.assertEqual(pj.main(sys.argv), 2)

    def test_good_run_writes_parseable_json_matching_report(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            in_path = str(Path(tmpdir) / "jira_raw.json")
            out_path = str(Path(tmpdir) / "pillar_data.json")
            self._write_raw(in_path)
            argv = ["parse_jira.py", in_path, out_path]
            with mock.patch.object(sys, "argv", argv):
                rc = pj.main(argv)
            self.assertEqual(rc, 0)
            with open(out_path, encoding="utf-8") as handle:
                data = json.load(handle)
            self.assertEqual(len(data["initiatives"]), 1)
            self.assertEqual(
                sum(len(i["capabilities"]) for i in data["initiatives"]), 1
            )
            self.assertEqual(len(data["excluded"]["initiatives_by_status"]), 1)
            self.assertEqual(
                len(data["excluded"]["capabilities_under_excluded_initiatives"]), 1
            )
            # TPMO-403 carries no EAP or GA date, so the new category counts it.
            self.assertEqual(
                [e["key"] for e in data["excluded"]["capabilities_without_dates"]],
                ["TPMO-403"],
            )


    def test_parse_report_counts_capabilities_without_dates(self):
        # The report is how an operator notices work has quietly left the plan,
        # so the new category must be in it, not only in the JSON.
        with tempfile.TemporaryDirectory() as tmpdir:
            in_path = str(Path(tmpdir) / "jira_raw.json")
            out_path = str(Path(tmpdir) / "pillar_data.json")
            self._write_raw(in_path)
            argv = ["parse_jira.py", in_path, out_path]
            stderr = io.StringIO()
            with contextlib.redirect_stderr(stderr):
                rc = pj.main(argv)
        self.assertEqual(rc, 0)
        self.assertIn("1 capabilities with no EAP or GA date", stderr.getvalue())


class TestBuildPillarDataMalformedInput(unittest.TestCase):
    """Finding 9: malformed input degrades without raising."""

    def _raw(self, initiatives):
        return {"pillar": "Intelligence", "quarter": "2026 Q4", "initiatives": initiatives}

    def test_missing_fields_key(self):
        raw = self._raw([{"key": "TPMO-30"}])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["initiatives_by_status"][0]["key"], "TPMO-30")

    def test_missing_status_key(self):
        raw = self._raw([{"key": "TPMO-30", "fields": {"summary": "No status"}}])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["initiatives_by_status"][0]["key"], "TPMO-30")

    def test_status_present_but_none(self):
        raw = self._raw([
            {"key": "TPMO-30", "fields": {"summary": "Null status", "status": None}}
        ])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["excluded"]["initiatives_by_status"][0]["key"], "TPMO-30")

    def test_missing_capabilities_key(self):
        raw = self._raw([_issue("TPMO-30", "AI Platform", "In Progress")])
        data = pj.build_pillar_data(raw)
        self.assertEqual(data["initiatives"], [])
        self.assertEqual(
            data["excluded"]["initiatives_no_capabilities"][0]["key"], "TPMO-30"
        )

    def test_description_explicitly_none(self):
        raw = self._raw([
            dict(
                _issue("TPMO-30", "AI Platform", "In Progress"),
                capabilities=[_issue("TPMO-403", "Cap", "In Progress", None)],
            )
        ])
        data = pj.build_pillar_data(raw)
        cap = data["initiatives"][0]["capabilities"][0]
        self.assertIsNone(cap["scope_raw"])
        self.assertNotIn("vision_raw", cap)

    def test_top_level_initiatives_missing(self):
        data = pj.build_pillar_data({"pillar": "X", "quarter": "2026 Q4"})
        self.assertEqual(data["initiatives"], [])
        self.assertEqual(data["excluded"]["initiatives_by_status"], [])



class TestDroppedLinkWarnings(unittest.TestCase):
    """Every link that does not reach the deck must be reported.

    Silence here hid two real ticket bugs in the live Sustainability run:
    TPMO-612's `[Recording|]` (empty URL) and TPMO-362's Overview links, which
    lost their slots to the section-scoped ones. Neither produced a warning, so
    nobody was told the deck was missing a chip.
    """

    def drops(self, description):
        seen = []
        pj.extract_links(description, on_unmatched=lambda l, u, r: seen.append((r, l)))
        return seen

    def test_malformed_wiki_link_with_empty_url_is_reported(self):
        # TPMO-612's real shape.
        drops = self.drops("h2. Demos\n[Recording|]\nh2. Prototypes\n[p|https://x/p]")
        self.assertIn(("malformed", "Recording"), drops)

    def test_malformed_covers_a_non_http_target(self):
        self.assertIn(("malformed", "Spec"), self.drops("[Spec|/wiki/page]"))

    def test_a_real_wiki_link_is_never_called_malformed(self):
        reasons = [r for r, _ in self.drops("[RAID Log|https://x/raid]")]
        self.assertNotIn("malformed", reasons)
        self.assertIn("unclassified", reasons)

    def test_superseded_link_is_reported_not_silently_discarded(self):
        # TPMO-362's real shape: Overview links classify, but the sections win.
        drops = self.drops(
            "h2. Overview\n[Opportunity Brief|https://x/opp]\n[Figma Design|https://x/fig]\n"
            "h2. Product Brief\n[ADM|https://x/adm]\nh2. Prototypes\n[ADM (Sales)|https://x/s]"
        )
        self.assertIn(("superseded", "Opportunity Brief"), drops)
        self.assertIn(("superseded", "Figma Design"), drops)

    def test_a_link_that_reaches_the_deck_is_never_reported(self):
        drops = self.drops("h2. Product Brief\n[ADM|https://x/adm]")
        self.assertEqual(drops, [], "the chosen link must not be reported as dropped")

    def test_chosen_links_are_unchanged_by_the_reporting(self):
        description = (
            "h2. Overview\n[Opportunity Brief|https://x/opp]\n"
            "h2. Product Brief\n[ADM|https://x/adm]"
        )
        self.assertEqual(
            pj.extract_links(description)["brief"],
            {"label": "ADM", "url": "https://x/adm"},
        )

    def test_the_warning_text_names_the_issue_and_the_label(self):
        warnings = []
        raw = {
            "pillar": "P",
            "quarter": "2026 Q4",
            "initiatives": [{
                "key": "TPMO-1",
                "fields": {"summary": "I", "status": {"name": "In Progress"},
                           "description": "h2. Vision\nv"},
                "capabilities": [{
                    "key": "TPMO-2",
                    "fields": {"summary": "C", "status": {"name": "In Progress"},
                               "description": "h2. Scope\ns\nh2. Demos\n[Recording|]"},
                }],
            }],
        }
        pj.build_pillar_data(raw, warnings)
        hits = [w for w in warnings if "Recording" in w]
        self.assertEqual(len(hits), 1, warnings)
        self.assertIn("TPMO-2", hits[0])
        self.assertIn("empty or not http", hits[0])



if __name__ == "__main__":
    unittest.main()


FIXTURE_DIR = Path(__file__).resolve().parent / "fixtures"
LIVE_FIXTURE = FIXTURE_DIR / "jira_raw_sustainability_2026q4.json"
LINK_PAYLOADS = FIXTURE_DIR / "contents_link_payloads.json"


def _load(path):
    with open(path, encoding="utf-8") as handle:
        return json.load(handle)


def _section_body(description, heading):
    """Re-derive a section body from the raw description without the parser.

    Deliberately independent of split_sections so the assertions below compare
    parser output against the fixture text rather than against the parser.
    """
    import re as _re

    text = (description or "").replace("\r\n", "\n").replace("\r", "\n")
    marker = "h2. " + heading + "\n"
    start = text.index(marker) + len(marker)
    rest = text[start:]
    nxt = _re.search(r"^h[23]\.[ \t]", rest, _re.M)
    return (rest[: nxt.start()] if nxt else rest).strip()


class LiveFixtureCase(unittest.TestCase):
    """Regression tests driven by real Jira text from the Sustainability run.

    `test/fixtures/jira_raw_sustainability_2026q4.json` is a verbatim subset of
    the `jira_raw.json` produced by the 2026 Q4 Sustainability acceptance run:
    the issues whose real description shapes exposed findings 1-5. Descriptions
    are unmodified Jira content.
    """

    @classmethod
    def setUpClass(cls):
        cls.raw = _load(LIVE_FIXTURE)
        cls.warnings = []
        cls.data = pj.build_pillar_data(copy.deepcopy(cls.raw), cls.warnings)
        cls.caps = {
            cap["key"]: cap
            for init in cls.data["initiatives"]
            for cap in init["capabilities"]
        }
        cls.descriptions = {
            cap["key"]: cap["fields"].get("description") or ""
            for init in cls.raw["initiatives"]
            for cap in init["capabilities"]
        }

    def warnings_for(self, key, needle=""):
        return [w for w in self.warnings if w.startswith(key + ":") and needle in w]


class TestFinding1HeadingVariants(LiveFixtureCase):
    def test_plain_overview_heading_is_ignored_for_l2_scope(self):
        # TPMO-237 and TPMO-675 still carry an `h2. Overview` from the old
        # template. It feeds nothing now; their Scope is the only narrative read.
        for key in ("TPMO-237", "TPMO-675"):
            description = self.descriptions[key]
            self.assertIn("h2. Overview", description, key)
            cap = self.caps[key]
            self.assertNotIn("vision_raw", cap)
            self.assertEqual(cap["scope_raw"], _section_body(description, "Scope"), key)
            self.assertNotEqual(cap["scope_raw"], _section_body(description, "Overview"), key)

    def test_markup_wrapped_scope_heading_resolves(self):
        # TPMO-36's headings are `h2. *Overview*` and `h2. *Scope*`; normalization
        # still strips the markup, and only `*Scope*` is read.
        description = self.descriptions["TPMO-36"]
        self.assertIn("h2. *Overview*", description)
        self.assertIn("h2. *Scope*", description)
        cap = self.caps["TPMO-36"]
        self.assertEqual(cap["scope_raw"], _section_body(description, "*Scope*"))
        self.assertNotIn("vision_raw", cap)

    def test_normalize_heading_strips_markup_and_trailing_colon(self):
        self.assertEqual(pj.normalize_heading("*Overview*"), "overview")
        self.assertEqual(pj.normalize_heading("*Scope*"), "scope")
        # TPMO-362 really carries `h3. Upcoming Dependency Dates:`.
        self.assertIn("Upcoming Dependency Dates:", self.descriptions["TPMO-362"])
        self.assertEqual(
            pj.normalize_heading("Upcoming Dependency Dates:"),
            "upcoming dependency dates",
        )

    def test_eap_yes_no_still_keys_separately_from_eap(self):
        self.assertNotEqual(
            pj.normalize_heading("EAP (yes/no)"), pj.normalize_heading("EAP")
        )

    def test_amplify_overview_is_ignored_even_when_present(self):
        # TPMO-362 carries Overview AND Amplify Overview from the old template.
        # Neither is read; its Scope is.
        description = self.descriptions["TPMO-362"]
        self.assertIn("h2. Overview", description)
        self.assertIn("h2. Amplify Overview", description)
        cap = self.caps["TPMO-362"]
        self.assertEqual(cap["scope_raw"], _section_body(description, "Scope"))
        self.assertNotEqual(cap["scope_raw"], _section_body(description, "Amplify Overview"))
        self.assertNotIn("vision_raw", cap)

    def test_every_live_capability_resolves_a_scope(self):
        # The one narrative a capability has. Nothing else is consulted, so a
        # capability without `h2. Scope` shows up here and must be fixed in Jira.
        no_scope = sorted(k for k, c in self.caps.items() if not c["scope_raw"])
        self.assertEqual(no_scope, [])

    def test_every_live_initiative_resolves_a_vision(self):
        no_vision = sorted(
            i["key"] for i in self.data["initiatives"] if not i["vision_raw"]
        )
        self.assertEqual(no_vision, [])

    def test_no_live_entity_carries_the_retired_field(self):
        for init in self.data["initiatives"]:
            self.assertNotIn("scope", init, init["key"])
            self.assertNotIn("scope_raw", init, init["key"])
            for cap in init["capabilities"]:
                self.assertNotIn("vision", cap, cap["key"])
                self.assertNotIn("vision_raw", cap, cap["key"])


class TestFinding2EapHeading(LiveFixtureCase):
    def test_bare_eap_heading_is_read(self):
        description = self.descriptions["TPMO-937"]
        self.assertIn("h2. EAP\n", description.replace("\r\n", "\n"))
        body = _section_body(description, "EAP")
        slot = self.caps["TPMO-937"]["milestones"]["eap"]
        self.assertEqual(slot["display"], body[: pj.DISPLAY_TRIM])

    def test_bare_eap_value_warns_instead_of_being_dropped(self):
        body = _section_body(self.descriptions["TPMO-937"], "EAP")
        matching = self.warnings_for("TPMO-937", "eap")
        self.assertTrue(
            any("unparseable date" in w and body in w for w in matching), matching
        )

    def test_two_digit_year_is_still_not_an_accepted_date_form(self):
        slot, warning = pj.normalize_date(
            _section_body(self.descriptions["TPMO-937"], "EAP"), (2026, 4)
        )
        self.assertIsNone(slot["date"])
        self.assertIsNotNone(warning)


class TestFinding3LinkSections(LiveFixtureCase):
    def assert_link_inside_section(self, key, category, heading):
        link = self.caps[key]["links"][category]
        self.assertIsNotNone(link, (key, category))
        self.assertIn(link["url"], _section_body(self.descriptions[key], heading))
        return link

    def test_product_brief_section_beats_a_keyword_match_elsewhere(self):
        # TPMO-362's Overview holds an "Opportunity Brief"; the real brief sits
        # under h2. Product Brief and must win.
        description = self.descriptions["TPMO-362"]
        overview = _section_body(description, "Overview")
        self.assertIn("Opportunity Brief", overview)
        link = self.assert_link_inside_section("TPMO-362", "brief", "Product Brief")
        self.assertNotIn(link["url"], overview)

    def test_prototypes_section_beats_a_figma_label_elsewhere(self):
        overview = _section_body(self.descriptions["TPMO-362"], "Overview")
        self.assertIn("Figma Design", overview)
        link = self.assert_link_inside_section(
            "TPMO-362", "prototype", "Prototypes"
        )
        self.assertNotIn(link["url"], overview)

    def test_prototype_section_link_with_no_keyword_still_classifies(self):
        # TPMO-574's prototypes are both labelled "Agent factory..." — no keyword.
        link = self.assert_link_inside_section("TPMO-574", "prototype", "Prototypes")
        self.assertIsNone(pj._classify(link["label"]))

    def test_first_link_in_a_section_wins(self):
        # The Prototypes section lists two links; the earlier one must win.
        section = _section_body(self.descriptions["TPMO-574"], "Prototypes")
        lines = [line for line in section.splitlines() if "http" in line]
        self.assertEqual(len(lines), 2, section)
        link = self.caps["TPMO-574"]["links"]["prototype"]
        self.assertIn(link["url"], lines[0])
        self.assertNotIn(link["url"], lines[1])

    def test_demo_section_membership_is_honoured(self):
        self.assert_link_inside_section("TPMO-574", "demo", "Demos")

    def test_keyword_fallback_still_fills_an_empty_category(self):
        # TPMO-362 has no Demos section at all, so the demo slot stays empty
        # rather than borrowing from another section.
        self.assertNotIn("h2. Demos", self.descriptions["TPMO-362"])
        self.assertIsNone(self.caps["TPMO-362"]["links"]["demo"])

    def test_sectioned_link_does_not_also_fill_a_keyword_slot(self):
        # A link under a link section belongs to that section. The keyword
        # fallback must not let the same link fill a second chip, or one
        # recording shows up as both the Brief and the Demo on the card.
        desc = (
            "h2. Scope\nx\n"
            "h2. Demos\n[Walkthrough of the brief|https://example.com/v1]\n"
        )
        links = pj.extract_links(desc)
        self.assertEqual(links["demo"]["url"], "https://example.com/v1")
        self.assertIsNone(links["brief"])
        self.assertIsNone(links["prototype"])

    def test_sectioned_link_that_lost_its_slot_is_still_reported(self):
        # The second link in a section is superseded, not quietly re-filed
        # under whatever its label happens to spell.
        desc = (
            "h2. Demos\n"
            "[First demo|https://example.com/a]\n"
            "[Second brief walkthrough|https://example.com/b]\n"
        )
        drops = []
        links = pj.extract_links(
            desc, on_unmatched=lambda label, url, reason: drops.append((url, reason))
        )
        self.assertEqual(links["demo"]["url"], "https://example.com/a")
        self.assertIsNone(links["brief"])
        self.assertEqual(drops, [("https://example.com/b", "superseded")])

    def test_description_only_call_path_still_works(self):
        links = pj.extract_links(self.descriptions["TPMO-574"])
        self.assertEqual(links, self.caps["TPMO-574"]["links"])


class TestFinding4Warnings(LiveFixtureCase):
    @staticmethod
    def _one_pair(init_description, cap_description):
        return {
            "pillar": "P",
            "quarter": "2026 Q4",
            "initiatives": [
                {
                    "key": "TPMO-1",
                    "fields": {
                        "summary": "Init",
                        "status": {"name": "In Progress"},
                        "description": init_description,
                    },
                    "capabilities": [
                        {
                            "key": "TPMO-2",
                            "fields": {
                                "summary": "Cap",
                                "status": {"name": "In Progress"},
                                "description": cap_description,
                            },
                        }
                    ],
                }
            ],
        }

    def test_missing_scope_names_key_slot_lookups_and_headings_present(self):
        # An L2 whose headings match no scope lookup at all.
        warnings = []
        pj.build_pillar_data(
            self._one_pair("h2. Vision\nv", "h2. Overview\no\nh2. Blockers\nnone"),
            warnings,
        )
        matching = [w for w in warnings if w.startswith("TPMO-2: scope")]
        self.assertEqual(len(matching), 1, warnings)
        warning = matching[0]
        for name in pj.L2_SCOPE_NAMES:
            self.assertIn(name, warning)
        # The description's own headings must be listed so the mismatch shows.
        self.assertIn("headings present:", warning)
        listed = warning.split("headings present:")[1]
        self.assertIn("overview", listed)
        self.assertIn("blockers", listed)

    def test_l1_with_only_amplify_overview_yields_no_vision_and_warns(self):
        # The section PR #574 removed. It must not silently become the vision.
        warnings = []
        data = pj.build_pillar_data(
            self._one_pair("h2. Amplify Overview\nao", "h2. Scope\ns"), warnings
        )
        init = data["initiatives"][0]
        self.assertIsNone(init["vision_raw"])
        matching = [w for w in warnings if w.startswith("TPMO-1: vision")]
        self.assertEqual(len(matching), 1, warnings)
        self.assertIn("tried Vision", matching[0])
        self.assertIn("amplify overview", matching[0].split("headings present:")[1])

    def test_l2_with_only_amplify_overview_yields_no_scope_and_warns(self):
        warnings = []
        data = pj.build_pillar_data(
            self._one_pair("h2. Vision\nv", "h2. Amplify Overview\nao"), warnings
        )
        cap = data["initiatives"][0]["capabilities"][0]
        self.assertIsNone(cap["scope_raw"])
        matching = [w for w in warnings if w.startswith("TPMO-2: scope")]
        self.assertEqual(len(matching), 1, warnings)
        self.assertIn("tried Scope", matching[0])
        self.assertIn("amplify overview", matching[0].split("headings present:")[1])

    def test_l2_with_both_scope_and_amplify_overview_uses_scope(self):
        warnings = []
        data = pj.build_pillar_data(
            self._one_pair(
                "h2. Vision\nv", "h2. Amplify Overview\nao\nh2. Scope\nthe scope"
            ),
            warnings,
        )
        cap = data["initiatives"][0]["capabilities"][0]
        self.assertEqual(cap["scope_raw"], "the scope")
        self.assertEqual([w for w in warnings if ": scope" in w], [])

    def test_no_warning_is_raised_for_a_field_that_no_longer_exists(self):
        warnings = []
        pj.build_pillar_data(self._one_pair("h2. Vision\nv", "h2. Scope\ns"), warnings)
        # An initiative has no scope slot and a capability has no vision slot,
        # so neither may be reported as missing.
        self.assertEqual([w for w in warnings if w.startswith("TPMO-1: scope")], [])
        self.assertEqual([w for w in warnings if w.startswith("TPMO-2: vision")], [])

    def test_a_dropped_link_is_named(self):
        # TPMO-574's Scope links "wk-dev testing" — no section, no keyword.
        self.assertIn("wk-dev testing", self.descriptions["TPMO-574"])
        matching = self.warnings_for("TPMO-574", "wk-dev testing")
        self.assertEqual(len(matching), 1, self.warnings)
        self.assertIn("dropped", matching[0])

    def test_template_placeholder_resolves_to_nothing_and_warns(self):
        body = _section_body(self.descriptions["TPMO-675"], "EAP (yes/no)")
        self.assertTrue(body.startswith("["))
        self.assertTrue(pj.is_placeholder(body))
        matching = self.warnings_for("TPMO-675", "placeholder")
        self.assertEqual(len(matching), 1, self.warnings)
        self.assertIn("EAP (yes/no)", matching[0])

    def test_a_real_wiki_link_is_not_a_placeholder(self):
        brief = _section_body(self.descriptions["TPMO-675"], "Product Brief")
        self.assertTrue(brief.startswith("["))
        self.assertFalse(pj.is_placeholder(brief))

    def test_a_bare_bracketed_url_is_not_a_placeholder(self):
        self.assertFalse(pj.is_placeholder("[https://example.workiva.net/doc]"))

    def test_documented_capabilities_produce_no_text_warnings(self):
        for key in ("TPMO-237", "TPMO-675", "TPMO-36", "TPMO-362"):
            self.assertEqual(self.warnings_for(key, "resolved to nothing"), [])


class TestFinding5IssueType(unittest.TestCase):
    """Real `Contents` link payloads from the same run (they carry issuetype)."""

    @classmethod
    def setUpClass(cls):
        cls.payloads = _load(LINK_PAYLOADS)
        cls.live = _load(LIVE_FIXTURE)

    def _capability_from_link(self, key):
        payload = self.payloads[key]
        self.assertEqual(payload["link_type"], "Contents")
        issue = payload["inwardIssue"]
        return {"key": issue["key"], "fields": issue["fields"]}

    def test_non_epic_capability_is_kept_but_warned(self):
        issue = self._capability_from_link("CARB-9058")
        self.assertEqual(issue["fields"]["issuetype"]["name"], "Initiative")
        warnings = []
        cap = pj.build_capability(issue, (2026, 4), warnings)
        self.assertEqual(cap["key"], "CARB-9058")
        matching = [w for w in warnings if "issue type" in w]
        self.assertEqual(len(matching), 1, warnings)
        self.assertIn("CARB-9058", matching[0])
        self.assertIn("Initiative", matching[0])

    def test_epic_in_another_project_does_not_warn(self):
        issue = self._capability_from_link("SUS-215")
        self.assertEqual(issue["fields"]["issuetype"]["name"], "Epic")
        warnings = []
        pj.build_capability(issue, (2026, 4), warnings)
        self.assertEqual([w for w in warnings if "issue type" in w], [])

    def test_absent_issuetype_is_tolerated(self):
        issue = [
            cap
            for init in self.live["initiatives"]
            for cap in init["capabilities"]
            if cap["key"] == "TPMO-362"
        ][0]
        self.assertNotIn("issuetype", issue["fields"])
        warnings = []
        cap = pj.build_capability(copy.deepcopy(issue), (2026, 4), warnings)
        self.assertEqual(cap["key"], "TPMO-362")
        self.assertEqual([w for w in warnings if "issue type" in w], [])


class TestL1Brief(unittest.TestCase):
    """The L1 brief sections the per-L1 overview slide shows beside Vision."""

    def _initiative(self, description):
        issue = {
            "key": "TPMO-1",
            "fields": {"summary": "An initiative", "status": {"name": "In Progress"},
                       "description": description},
        }
        return pj.build_initiative(issue, [], "2027 Q1", [], 0)

    def test_every_brief_field_is_read(self):
        init = self._initiative(
            "h2. Vision\nThe vision.\n"
            "h2. Priorities\n1. One\n2. Two\n"
            "h2. North Star Metric (through 12/31/2027)\nUp 10%.\n"
            "h2. Rationale for Initiative\nBecause.\n"
            "h2. Partner Strategy\nWith partners.\n"
            "h2. Vision Demo\n[Demo|https://x.test/d]\n"
        )
        self.assertEqual(init["brief"]["priorities"], "1. One\n2. Two")
        self.assertEqual(init["brief"]["north_star"], "Up 10%.")
        self.assertEqual(init["brief"]["rationale"], "Because.")
        self.assertEqual(init["brief"]["partner_strategy"], "With partners.")
        self.assertEqual(init["brief"]["demo"], "[Demo|https://x.test/d]")

    def test_north_star_is_matched_by_prefix_whatever_window_it_names(self):
        # Every Sustainability L1 heads it "North Star Metric (through
        # 12/31/2027)" and that window moves each year. An exact-match lookup
        # silently returns None and the slide loses the field.
        for heading in (
            "North Star Metric",
            "North Star Metric (through 12/31/2027)",
            "North Star Metric (through 6/30/2028)",
            "North Star Metric:",
        ):
            init = self._initiative(f"h2. Vision\nV.\nh2. {heading}\nUp 10%.\n")
            self.assertEqual(init["brief"]["north_star"], "Up 10%.", heading)

    def test_a_prefix_match_does_not_reach_an_unrelated_heading(self):
        init = self._initiative("h2. Vision\nV.\nh2. Northern Lights\nNope.\n")
        self.assertIsNone(init["brief"]["north_star"])

    def test_every_brief_key_is_present_even_when_the_sections_are_not(self):
        # generate.js reads these by key; a missing key would be a TypeError on a
        # pillar whose template predates them.
        init = self._initiative("h2. Vision\nOnly a vision.\n")
        self.assertEqual(
            sorted(init["brief"]),
            ["demo", "north_star", "partner_strategy", "priorities", "rationale"],
        )
        self.assertTrue(all(v is None for k, v in init["brief"].items()))

    def test_a_template_placeholder_resolves_to_nothing_and_warns(self):
        warnings = []
        issue = {
            "key": "TPMO-2",
            "fields": {
                "summary": "An initiative",
                "status": {"name": "In Progress"},
                "description": "h2. Vision\nV.\nh2. Priorities\n[List the priorities here]\n",
            },
        }
        init = pj.build_initiative(issue, [], "2027 Q1", warnings, 0)
        self.assertIsNone(init["brief"]["priorities"])
        self.assertTrue(any("priorities" in w for w in warnings), warnings)

    def test_a_placeholder_under_a_PREFIX_matched_heading_also_resolves_to_nothing(self):
        # pick_prefixed has its own placeholder branch; without it the template's
        # own instruction text renders on the slide as if it were the metric.
        warnings = []
        issue = {
            "key": "TPMO-4",
            "fields": {
                "summary": "An initiative",
                "status": {"name": "In Progress"},
                "description": (
                    "h2. Vision\nV.\n"
                    "h2. North Star Metric (through 12/31/2027)\n"
                    "[What measure proves this worked?]\n"
                ),
            },
        }
        init = pj.build_initiative(issue, [], "2027 Q1", warnings, 0)
        self.assertIsNone(init["brief"]["north_star"])
        self.assertTrue(any("north star" in w.lower() for w in warnings), warnings)

    def test_the_brief_never_feeds_the_vision(self):
        # The single-narrative rule: a missing Vision stays missing and warns; it
        # does not borrow Rationale or any other brief section.
        warnings = []
        issue = {
            "key": "TPMO-3",
            "fields": {
                "summary": "An initiative",
                "status": {"name": "In Progress"},
                "description": "h2. Rationale for Initiative\nBecause.\nh2. Priorities\nOne.\n",
            },
        }
        init = pj.build_initiative(issue, [], "2027 Q1", warnings, 0)
        self.assertIsNone(init["vision_raw"])
        self.assertEqual(init["brief"]["rationale"], "Because.")
        self.assertTrue(any("vision" in w for w in warnings), warnings)
