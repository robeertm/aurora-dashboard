"""Cards must not push the cards below them around while the view builds.

Stand-ins for Home Assistant's `hui-card` (config set before it is attached, its
element arrives late and the card updates then) are stacked three high; the
helper is loaded as it is. Opened for the first time nothing is known about the
cards, so the cards below move as each one draws (that is the jump this test
needs to see, otherwise it proves nothing). Opened a second time in the same
browser profile the helper has remembered the heights and reserves them before
the card has drawn: the third card must not move at all.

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
URL = "http://aurora.test/aurora-home/home"

PAGE = """<!doctype html>
<html><head><style>body { margin: 0; padding: 10px; background: #11111b; }</style></head>
<body><div id="host"></div>
<script>
  // Like hui-card: light DOM, `config` set before it is attached, the card
  // element is added later (custom card not loaded yet) and the card updates.
  class HuiCard extends HTMLElement {
    // Lit: the first update runs in a microtask after attaching, before the paint
    connectedCallback() { queueMicrotask(() => { this.willUpdate(); this.updated(); }); }
    willUpdate() {}
    updated() {}
    draw(h) {
      const el = document.createElement("div");
      el.style.height = h + "px";
      el.style.background = "#313244";
      this.appendChild(el);
      this.updated();
    }
  }
  customElements.define("hui-card", HuiCard);
</script>
<script>%s</script>
<script>
  const heights = [90, 140, 60];
  const cards = heights.map((h, i) => {
    const c = document.createElement("hui-card");
    c.style.display = "block";
    c.config = { type: "custom:button-card", template: "t" + i, name: "card " + i };
    document.getElementById("host").appendChild(c);
    setTimeout(() => c.draw(h), 400 + i * 500);
    return c;
  });
  window.__tops = [];
  window.__vis = [];
  window.__cls = 0;
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
      .observe({ type: "layout-shift", buffered: true });
  } catch (e) { window.__cls = -1; }
  const t0 = performance.now();
  const tick = () => {
    window.__vis.push(cards.map((c) => getComputedStyle(c).visibility));
    window.__tops.push(cards[2].getBoundingClientRect().top);
    if (performance.now() - t0 < 3200) requestAnimationFrame(tick);
  };
  // the very first look: after the cards' first update (a microtask), before any paint
  Promise.resolve().then(tick);
</script>
</body></html>"""


def engines():
    return [e for e in os.environ.get("AURORA_UI_ENGINES", "chromium,webkit").split(",") if e]


@unittest.skipIf(sync_playwright is None, "playwright not installed")
class CardHeightsAreReserved(unittest.TestCase):
    def load_twice(self, engine, width):
        html = PAGE % read(HELPER)
        with sync_playwright() as p:
            try:
                browser = getattr(p, engine).launch()
            except Exception as exc:  # browser not installed here
                self.skipTest("%s not available: %s" % (engine, str(exc).splitlines()[0]))
            try:
                ctx = browser.new_context(viewport={"width": width, "height": 800})
                out = []
                for _ in range(2):
                    page = ctx.new_page()
                    page.route("http://aurora.test/**", lambda r: r.fulfill(
                        body=html, content_type="text/html"))
                    page.goto(URL)
                    page.wait_for_timeout(3800)   # draw, quiet, release, memory written
                    tops = page.evaluate("window.__tops")
                    final = page.evaluate(
                        "[...document.querySelectorAll('hui-card')].map(c => ["
                        "Math.round(c.getBoundingClientRect().height), c.style.minHeight])")
                    out.append((tops, final, page.evaluate("window.__vis"), page.evaluate("window.__cls")))
                    page.close()
                return out
            finally:
                browser.close()

    def test_second_load_does_not_move_the_cards_below(self):
        for engine in engines():
            for width in (390, 1440):
                with self.subTest(engine=engine, width=width):
                    first, second = self.load_twice(engine, width)
                    tops1, tops2 = first[0], second[0]
                    # first visit: the third card is pushed down as the two above it draw
                    self.assertGreater(max(tops1) - min(tops1), 100)
                    # second visit: it stays where it is from the first frame on
                    self.assertLessEqual(max(tops2) - min(tops2), 1)
                    # the reservation is gone again and the real heights stand
                    self.assertEqual(second[1], [[90, ""], [140, ""], [60, ""]])

    def test_cold_first_visit_shows_all_cards_at_once_without_shift(self):
        for engine in engines():
            for width in (390, 1440):
                with self.subTest(engine=engine, width=width):
                    first, second = self.load_twice(engine, width)
                    vis = first[2]
                    # held back while the cards above are still drawing ...
                    self.assertEqual(vis[0], ["hidden"] * 3)
                    # ... then every card is shown, together
                    self.assertEqual(vis[-1], ["visible"] * 3)
                    for row in vis:
                        self.assertIn(len(set(row)), (1,), row)
                    # no hidden card is ever seen moving (Chromium measures it for real)
                    if engine == "chromium":
                        self.assertLessEqual(first[3], 0.1)
                    # a returning visitor needs no hold-back
                    self.assertEqual(second[2][0], ["visible"] * 3)


if __name__ == "__main__":
    unittest.main()
