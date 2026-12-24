#!/usr/bin/env python3
"""Measure how much the Aurora views JUMP while they load (layout shift, "CLS").

    python3 tools/perf/cls.py --env ~/.config/ha/robert.env [--views home,klima]
        [--browser chromium|webkit] [--phone] [--runs 3] [--warm] [--helper file.js]
        [--json out.json]

Reads HA_URL and HA_TOKEN (a long-lived token) from an env file; the token never
appears in a command line. Needs Playwright (Chromium and/or WebKit). Only light,
read-only page loads, nothing is switched.

Chromium reports the real Layout Instability API: score = sum of shifts without
recent input, and the elements that moved most. WebKit has no such API, so it is
approximated per animation frame: for every card/section element that existed in
the previous frame, impact (share of the viewport the element covers before and
after) x distance (share of the longer viewport side), summed over elements. That
over-counts overlaps a little, so compare WebKit numbers only with WebKit numbers.

`--warm` loads each view once first (the helper learns card heights there) and
measures the second load, which is what a returning visitor sees. Without it the
first load of a fresh browser profile is measured (nothing remembered yet).
"""
import argparse
import json
import statistics
import sys
import time

VIEWS = ["home", "smarthome", "automations", "licht", "klima", "energie", "netz", "radio", "system", "auto"]
DASH = "aurora-home"

CHROMIUM_PROBE = """
(() => {
  window.__cls = { score: 0, shifts: [] };
  const name = (n) => {
    if (!n) return '?';
    const t = (n.tagName || '#text').toLowerCase();
    const c = n.config || n._config;
    const tpl = c && (c.template || c.type);
    return t + (tpl ? '[' + tpl + ']' : '');
  };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__cls.score += e.value;
        window.__cls.shifts.push({
          t: Math.round(e.startTime), v: +e.value.toFixed(4),
          n: (e.sources || []).slice(0, 4).map((s) => name(s.node) + ' ' +
            Math.round(s.previousRect.y) + '->' + Math.round(s.currentRect.y) +
            ' h' + Math.round(s.currentRect.height)),
        });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) { window.__cls.error = String(e); }
})();
"""

WEBKIT_PROBE = """
(() => {
  window.__cls = { score: 0, shifts: [] };
  const vw = innerWidth, vh = innerHeight, vmax = Math.max(vw, vh);
  const prev = new WeakMap();
  const SEL = 'hui-card, hui-section, hui-grid-section, ha-card';
  const all = [];
  const walk = (root, out) => {
    for (const el of root.querySelectorAll(SEL)) out.push(el);
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) walk(el.shadowRoot, out);
  };
  let t0 = performance.now(), frame = 0;
  const tick = () => {
    frame++;
    // The full deep walk is costly: every 3rd frame is enough to see a shift.
    if (frame % 3 === 0) {
      const els = []; walk(document, els);
      let sum = 0;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const cur = { x: r.x, y: r.y, w: r.width, h: r.height };
        const p = prev.get(el);
        prev.set(el, cur);
        if (!p || cur.w < 1 || cur.h < 1) continue;
        const moved = Math.max(Math.abs(cur.x - p.x), Math.abs(cur.y - p.y));
        if (moved < 1) continue;
        const top = Math.max(0, Math.min(p.y, cur.y));
        const bot = Math.min(vh, Math.max(p.y + p.h, cur.y + cur.h));
        const left = Math.max(0, Math.min(p.x, cur.x));
        const right = Math.min(vw, Math.max(p.x + p.w, cur.x + cur.w));
        if (bot <= top || right <= left) continue;
        sum += ((bot - top) * (right - left) / (vw * vh)) * (moved / vmax);
      }
      // sections and the cards inside them move together: normalise by the
      // nesting factor so one jump is not counted three times.
      sum /= 2;
      if (sum > 0.0005) {
        window.__cls.score += sum;
        window.__cls.shifts.push({ t: Math.round(performance.now() - t0), v: +sum.toFixed(4), n: [] });
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
"""

COUNT = """
() => {
  let n = 0;
  const walk = (root) => {
    n += root.querySelectorAll('ha-card').length;
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) walk(el.shadowRoot);
  };
  walk(document);
  return n;
}
"""


def read_env(path):
    out = {}
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def run_view(ctx, base, view, probe, wait_s, shot=None):
    page = ctx.new_page()
    page.add_init_script(probe)
    t0 = time.time()
    page.goto("%s/%s/%s" % (base, DASH, view), wait_until="domcontentloaded", timeout=120000)
    # built = number of cards unchanged for 2.5 s (max wait_s)
    last, since = -1, time.time()
    built = None
    while time.time() - t0 < wait_s:
        page.wait_for_timeout(250)
        try:
            n = page.evaluate(COUNT)
        except Exception:
            continue
        if n != last:
            last, since = n, time.time()
        elif n > 3 and time.time() - since > 2.5:
            built = since - t0
            break
    page.wait_for_timeout(1500)
    res = page.evaluate("window.__cls")
    res["cards"] = last
    res["built_s"] = round(built, 1) if built else None
    if shot:
        page.screenshot(path=shot, full_page=False, timeout=60000)
    page.close()
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--env", required=True)
    ap.add_argument("--views", default="home,klima")
    ap.add_argument("--browser", default="chromium", choices=["chromium", "webkit"])
    ap.add_argument("--phone", action="store_true")
    ap.add_argument("--runs", type=int, default=3)
    ap.add_argument("--warm", action="store_true")
    ap.add_argument("--wait", type=int, default=60)
    ap.add_argument("--helper", help="serve this file instead of the helper the dashboard loads "
                    "(compare two versions in the same browser)")
    ap.add_argument("--json")
    ap.add_argument("--shots", help="folder for one screenshot per view (last run)")
    a = ap.parse_args()

    from playwright.sync_api import sync_playwright

    env = read_env(a.env)
    base = env["HA_URL"].rstrip("/")
    tok = {"access_token": env["HA_TOKEN"], "token_type": "Bearer", "expires_in": 31536000,
           "hassUrl": base, "clientId": base + "/", "expires": int(time.time() * 1000) + 31536000 * 1000,
           "refresh_token": "x"}
    init = ("localStorage.setItem('hassTokens', %s);"
            "localStorage.setItem('dockedSidebar', '\"always_hidden\"');"
            "localStorage.setItem('selectedTheme', '{\"theme\":\"Aurora\",\"dark\":true}');") % json.dumps(json.dumps(tok))
    probe = CHROMIUM_PROBE if a.browser == "chromium" else WEBKIT_PROBE
    size = {"width": 390, "height": 844} if a.phone else {"width": 1440, "height": 1000}
    results = {}
    with sync_playwright() as p:
        br = getattr(p, a.browser).launch()
        for view in a.views.split(","):
            runs = []
            for i in range(a.runs):
                kw = dict(viewport=size, device_scale_factor=1, locale="en-GB", timezone_id="Europe/Rome")
                if a.phone:
                    kw.update(has_touch=True, is_mobile=True, device_scale_factor=3)
                ctx = br.new_context(**kw)
                ctx.add_init_script(init)
                if a.helper:
                    src = open(a.helper, encoding="utf-8").read()
                    ctx.route("**/aurora-effects.js*", lambda r, src=src: r.fulfill(
                        body=src, content_type="application/javascript"))
                if a.warm:
                    run_view(ctx, base, view, probe, a.wait)
                shot = None
                if a.shots and i == a.runs - 1:
                    import os
                    os.makedirs(a.shots, exist_ok=True)
                    shot = "%s/%s-%s-%s.png" % (a.shots, a.browser, "390" if a.phone else "1440", view)
                r = run_view(ctx, base, view, probe, a.wait, shot)
                ctx.close()
                runs.append(r)
                print("  %-12s run %d: cls %.3f  built %ss  cards %s  shifts %d" % (
                    view, i + 1, r["score"], r["built_s"], r["cards"], len(r["shifts"])), file=sys.stderr)
            med = statistics.median(r["score"] for r in runs)
            results[view] = {"median": round(med, 3), "runs": runs}
            print("%-12s median CLS %.3f" % (view, med))
        br.close()
    if a.json:
        json.dump(results, open(a.json, "w"), indent=1)


if __name__ == "__main__":
    main()
