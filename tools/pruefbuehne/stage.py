#!/usr/bin/env python3
"""Build the test stage: a static page that shows every view of the dashboard.

    python3 tools/pruefbuehne/stage.py [OUTDIR]     (default tools/pruefbuehne/out)

The page needs no network and no Home Assistant. It loads the real
`dist/aurora-effects.js`, builds a stand-in `hass` object from snapshot.json
(states only; `callService` is a stub that records the call and never leaves the
page) and draws each card of the public dashboard (dashboard/aurora.yaml) as a
plain tile with its entity states. The stage checks layout and helper behaviour,
not the third-party cards themselves.
"""
import json
import os
import shutil
import sys

try:
    import yaml
except ImportError:  # the browser runner has no PyYAML: use the committed views.json
    yaml = None

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))


def slim(card):
    """Keep what the tile needs: type, template, name, label, icon, entity, nested cards."""
    if not isinstance(card, dict):
        return None
    out = {k: card[k] for k in ("type", "template", "icon", "entity", "title") if isinstance(card.get(k), str)}
    for k in ("name", "label"):
        if isinstance(card.get(k), str) and not card[k].lstrip().startswith("[[["):
            out[k] = card[k]
    ents = card.get("entities")
    if isinstance(ents, list):
        out["entities"] = [e if isinstance(e, str) else (e or {}).get("entity") for e in ents
                           if isinstance(e, str) or isinstance(e, dict)][:12]
    kids = [slim(c) for c in (card.get("cards") or []) if isinstance(c, dict)]
    if kids:
        out["cards"] = [k for k in kids if k]
    if isinstance(card.get("columns"), int):
        out["columns"] = card["columns"]
    return out


def views(dash):
    res = []
    for v in dash["views"]:
        secs = []
        for s in v.get("sections") or []:
            secs.append({"span": s.get("column_span", 1),
                         "cards": [c for c in (slim(c) for c in s.get("cards") or []) if c]})
        res.append({"path": v.get("path"), "title": v.get("title"), "sections": secs,
                    "cols": v.get("max_columns", 3)})
    return res


VIEWS_JSON = os.path.join(HERE, "views.json")


def load_views():
    """Views from the public dashboard; views.json is its committed copy (refresh: `stage.py --views`)."""
    if yaml is not None:
        with open(os.path.join(ROOT, "dashboard", "aurora.yaml"), encoding="utf-8") as f:
            return views(yaml.safe_load(f))
    with open(VIEWS_JSON, encoding="utf-8") as f:
        return json.load(f)


def build(out):
    vw = load_views()
    with open(os.path.join(HERE, "snapshot.json"), encoding="utf-8") as f:
        snap = json.load(f)
    os.makedirs(out, exist_ok=True)
    shutil.copy(os.path.join(ROOT, "dist", "aurora-effects.js"), os.path.join(out, "aurora-effects.js"))
    shutil.copy(os.path.join(HERE, "stage.js"), os.path.join(out, "stage.js"))
    shutil.copy(os.path.join(HERE, "stage.html"), os.path.join(out, "index.html"))
    with open(os.path.join(out, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.__STAGE = " + json.dumps({"states": snap["states"], "views": vw}) + ";\n")
    return out


if __name__ == "__main__":
    if sys.argv[1:] == ["--views"]:
        with open(VIEWS_JSON, "w", encoding="utf-8") as f:
            json.dump(load_views(), f, separators=(",", ":"))
        sys.exit(0)
    print(build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out")))
