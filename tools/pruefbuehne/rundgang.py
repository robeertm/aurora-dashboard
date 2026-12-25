#!/usr/bin/env python3
"""WebKit tour of the test stage: every view at 390 and 1440 px (light), photos, call counter.

    python3 /srv/wk/bin/webkit_messen.py skript <repo> tools/pruefbuehne/rundgang.py --out <dir>

Needs no network and no Home Assistant. Fails if a stand-in service call went
anywhere but the recording stub, or if a view is empty or overflows sideways.
"""
import functools
import http.server
import os
import tempfile
import threading

from playwright.sync_api import sync_playwright
from rundgang_lib import Rundgang

REPO = os.environ.get("REPO") or "/quelle"
import importlib.util  # noqa: E402

spec = importlib.util.spec_from_file_location("stage", os.path.join(REPO, "tools", "pruefbuehne", "stage.py"))
stage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stage)

out = stage.build(tempfile.mkdtemp(prefix="stage-"))
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=out)
handler.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/" % srv.server_address[1]

rg = Rundgang(titel="Aurora Pruefbuehne")
with sync_playwright() as pw:
    for zelle in rg.zellen(breiten=(390, 1440), farben=("hell",), browser="webkit"):
        with rg.sitzung(pw, zelle) as seite:
            rg.gehe_zu(seite, URL)
            paths = seite.eval_on_selector_all("nav button", "b => b.map(x => x.dataset.view)")
            for p in paths:
                seite.click('nav button[data-view="%s"]' % p)
                seite.wait_for_timeout(2200)
                rg.ort(seite, p)
                if seite.evaluate("document.querySelectorAll('ha-card').length") == 0:
                    rg.befund(zelle["name"], p, "leer", "hoch", "no cards drawn")
                if seite.evaluate("document.documentElement.scrollWidth > innerWidth + 1"):
                    rg.befund(zelle["name"], p, "ueberlauf", "hoch", "sideways overflow")
                rg.foto(seite, "bühne-%s" % p, zelle)
            print(zelle["name"], "views", len(paths), "stub calls", seite.evaluate("window.__calls.length"))
rg.abschliessen()
srv.shutdown()
