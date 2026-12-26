"""The test stage: anonymised snapshot, no private strings, stub never calls out."""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest

from tests.helpers import ROOT

STAGE_DIR = os.path.join(ROOT, "tools", "pruefbuehne")
sys.path.insert(0, STAGE_DIR)
import anonymize  # noqa: E402
import stage  # noqa: E402

try:
    from playwright.sync_api import sync_playwright
except Exception:  # pragma: no cover
    sync_playwright = None


class Anonymize(unittest.TestCase):
    def test_ids_names_and_text_are_replaced(self):
        src = [{"entity_id": "light.kinderzimmer_anna", "state": "Anna ist da",
                "attributes": {"friendly_name": "Anna Lampe", "brightness": 200, "gps": "51.1,14.2",
                               "device_class": "x"}},
               {"entity_id": "person.anna", "state": "home", "attributes": {}}]
        out, mapping = anonymize.anonymize(src)
        blob = json.dumps(out)
        self.assertEqual(len(out), 1)  # person dropped
        for word in ("anna", "kinderzimmer", "51.1", "gps"):
            self.assertNotIn(word, blob.lower())
        self.assertEqual(out[0]["state"], "unknown")
        self.assertEqual(out[0]["attributes"]["brightness"], 200)


class Snapshot(unittest.TestCase):
    def test_committed_snapshot_is_clean(self):
        with open(os.path.join(STAGE_DIR, "snapshot.json"), encoding="utf-8") as f:
            snap = json.load(f)
        self.assertGreater(len(snap["states"]), 100)
        for s in snap["states"]:
            self.assertRegex(s["entity_id"], r"^[a-z_]+\.[a-z0-9_]+_\d+$")
            self.assertRegex(s["attributes"]["friendly_name"], r"^[A-Za-z ]+ \d+$")
            self.assertNotIn("@", json.dumps(s))
            self.assertNotRegex(json.dumps(s), r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")


class Build(unittest.TestCase):
    def test_views_json_is_current(self):
        try:
            import yaml  # noqa: F401
        except ImportError:
            self.skipTest("no PyYAML")
        with open(stage.VIEWS_JSON, encoding="utf-8") as f:
            self.assertEqual(json.load(f), stage.load_views(), "run: python3 tools/pruefbuehne/stage.py --views")


    def test_stage_builds_offline(self):
        out = stage.build(tempfile.mkdtemp(prefix="stage-test-"))
        for name in ("index.html", "data.js", "stage.js", "aurora-effects.js"):
            self.assertTrue(os.path.getsize(os.path.join(out, name)) > 0)
        data = open(os.path.join(out, "data.js"), encoding="utf-8").read()
        self.assertGreaterEqual(data.count('"path"'), 15)
        js = open(os.path.join(out, "stage.js"), encoding="utf-8").read()
        self.assertNotRegex(js, r"fetch\(|XMLHttpRequest|WebSocket|https?://")


@unittest.skipUnless(sync_playwright, "needs Playwright")
class Browser(unittest.TestCase):
    def test_all_views_draw_and_calls_are_only_counted(self):
        out = stage.build(tempfile.mkdtemp(prefix="stage-test-"))
        with sync_playwright() as pw:
            try:
                b = pw.webkit.launch()
            except Exception as e:  # pragma: no cover
                self.skipTest(str(e).splitlines()[0])
            page = b.new_page(viewport={"width": 390, "height": 800})
            requests = []
            page.on("request", lambda r: requests.append(r.url))
            page.goto("file://" + os.path.join(out, "index.html"))
            paths = page.eval_on_selector_all("nav button", "b => b.map(x => x.dataset.view)")
            self.assertGreaterEqual(len(paths), 15)
            for p in paths:
                page.click('nav button[data-view="%s"]' % p)
                self.assertGreater(page.evaluate("document.querySelectorAll('ha-card').length"), 0, p)
                self.assertFalse(page.evaluate("document.documentElement.scrollWidth > innerWidth + 1"), p)
            # views without an entity tile exist (explorer, lights ...): go to the overview first
            page.click('nav button[data-view="%s"]' % paths[0])
            self.assertGreater(page.evaluate("document.querySelectorAll('ha-card .v').length"), 0)
            page.click("ha-card:has(.v)")
            self.assertEqual(page.evaluate("window.__calls.length"), 1)
            b.close()
        self.assertTrue(all(u.startswith("file://") for u in requests), requests)


if __name__ == "__main__":
    unittest.main()
