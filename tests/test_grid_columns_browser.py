"""Grid columns must not depend on load order or timing.

A view of group cards (a 2-column grid of stack-in-cards, each holding a
3-column grid of tiles) is rebuilt with stand-ins for Home Assistant's grid card
and for a stack-in-card that arrives late, as it does on a slow connection.
Whatever the delay, a phone must end up with the groups below each other and
two tiles per row, a desktop with two groups side by side and three tiles per
row.

Before the fix the helper read the column count from the computed style and the
minimum card width from what was already rendered. A late group card left the
groups side by side for a while, and a tile grid first seen at half width kept a
single column for good.

Needs Playwright with a browser; skipped otherwise.
"""
import os
import unittest

from tests.helpers import ROOT, read

try:
    from playwright.sync_api import sync_playwright
except Exception:  # pragma: no cover - optional dependency
    sync_playwright = None

HELPER = os.path.join(ROOT, "dist", "aurora-effects.js")

PAGE = """<!doctype html>
<html><head><style>body { margin: 0; padding: 10px; background: #11111b; }</style></head>
<body><div id="host"></div>
<script>
  const sheet = new CSSStyleSheet();
  sheet.replaceSync("#root { display: grid; gap: 8px; " +
    "grid-template-columns: repeat(var(--grid-card-column-count, 3), minmax(0, 1fr)); }");
  const tile = () => { const t = document.createElement("div"); t.style.height = "60px"; t.style.background = "#313244"; return t; };
  const make = (c) => {
    if (c.type !== "custom:stack-in-card") return tile();
    // Like hui-card: a placeholder until the custom card is defined.
    const ph = document.createElement("div");
    ph.style.height = "40px";
    customElements.whenDefined("stack-in-card").then(() => {
      const s = document.createElement("stack-in-card");
      s.setConfig(c);
      ph.replaceWith(s);
    });
    return ph;
  };
  class HuiGridCard extends HTMLElement {
    static elementStyles = [{ styleSheet: sheet }];
    setConfig(c) {
      this._config = c;
      this.style.setProperty("--grid-card-column-count", String(c.columns || 3));
    }
    connectedCallback() {
      if (this.shadowRoot) return;
      const sr = this.attachShadow({ mode: "open" });
      sr.adoptedStyleSheets = [sheet];
      const root = document.createElement("div");
      root.id = "root";
      for (const c of this._config.cards) {
        const h = document.createElement("hui-card");
        h.style.display = "block";
        h.appendChild(make(c));
        root.appendChild(h);
      }
      sr.appendChild(root);
      queueMicrotask(() => this.updated(new Map()));
    }
    updated() {}
  }
  customElements.define("hui-grid-card", HuiGridCard);
  const tiles = { type: "grid", columns: 3, cards: Array.from({ length: 8 }, () => ({ type: "custom:button-card" })) };
  const group = { type: "custom:stack-in-card", cards: [tiles] };
  const view = document.createElement("hui-grid-card");
  view.setConfig({ type: "grid", columns: 2, cards: [group, group, group, group] });
  document.getElementById("host").appendChild(view);
  setTimeout(() => {
    customElements.define("stack-in-card", class extends HTMLElement {
      setConfig(c) { this._c = c; }
      connectedCallback() {
        if (this.shadowRoot) return;
        const sr = this.attachShadow({ mode: "open" });
        const card = document.createElement("ha-card");
        card.style.display = "block";
        const g = document.createElement("hui-grid-card");
        g.setConfig(this._c.cards[0]);
        card.appendChild(g);
        sr.appendChild(card);
      }
    });
  }, %d);
</script>
%s
</body></html>"""

READ = """() => {
  const outer = document.querySelector('hui-grid-card').shadowRoot.querySelector('#root');
  const inner = [...outer.querySelectorAll('stack-in-card')].map(
    (s) => s.shadowRoot.querySelector('hui-grid-card').shadowRoot.querySelector('#root'));
  const n = (r) => getComputedStyle(r).gridTemplateColumns.split(' ').length;
  return { outer: n(outer), inner: inner.map(n), groups: inner.length };
}"""


def engines():
    return [e for e in os.environ.get("AURORA_UI_ENGINES", "chromium,webkit").split(",") if e]


@unittest.skipIf(sync_playwright is None, "playwright not installed")
class GridColumnsIndependentOfTiming(unittest.TestCase):
    def layout(self, engine, width, delay_ms, helper_src):
        with sync_playwright() as p:
            try:
                browser = getattr(p, engine).launch()
            except Exception as exc:  # browser not installed here
                self.skipTest("%s not available: %s" % (engine, str(exc).splitlines()[0]))
            try:
                page = browser.new_page(viewport={"width": width, "height": 800})
                page.set_content(PAGE % (delay_ms, "<script>%s</script>" % helper_src))
                # the late card plus one sweep tick of the helper
                page.wait_for_timeout(delay_ms + 1500)
                return page.evaluate(READ)
            finally:
                browser.close()

    def test_phone_groups_stack_and_tiles_pair_up(self):
        src = read(HELPER)
        for engine in engines():
            for delay in (0, 600, 2500):
                with self.subTest(engine=engine, delay=delay):
                    got = self.layout(engine, 390, delay, src)
                    self.assertEqual(got, {"outer": 1, "inner": [2, 2, 2, 2], "groups": 4})

    def test_desktop_keeps_the_configured_columns(self):
        src = read(HELPER)
        for engine in engines():
            for delay in (0, 2500):
                with self.subTest(engine=engine, delay=delay):
                    got = self.layout(engine, 1440, delay, src)
                    self.assertEqual(got, {"outer": 2, "inner": [3, 3, 3, 3], "groups": 4})

    def test_very_wide_screen_uses_more_columns_and_lifts_the_view_cap(self):
        src = read(HELPER)
        for engine in engines():
            with self.subTest(engine=engine):
                got = self.layout(engine, 2000, 0, src)
                self.assertEqual(got, {"outer": 4, "inner": [3, 3, 3, 3], "groups": 4})

    def test_view_width_cap_is_lifted_in_the_document(self):
        src = read(HELPER)
        self.assertIn("--ha-view-sections-column-max-width", src)


if __name__ == "__main__":
    unittest.main()
