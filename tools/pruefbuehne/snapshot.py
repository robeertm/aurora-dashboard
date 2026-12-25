#!/usr/bin/env python3
"""Take the anonymised state snapshot for the test stage (read only, one request).

    python3 tools/pruefbuehne/snapshot.py            reads HA_URL / HA_TOKEN from ~/.config/ha/robert.env
    python3 tools/pruefbuehne/snapshot.py --from FILE   anonymise a saved /api/states dump

The token is read in this process only (never an argument, never printed).
Only GET /api/states is called; nothing is ever written to Home Assistant.
"""
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from anonymize import anonymize  # noqa: E402

OUT = os.path.join(HERE, "snapshot.json")


def env(path):
    vals = {}
    with open(os.path.expanduser(path), encoding="utf-8") as f:
        for line in f:
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.rstrip("\n").split("=", 1)
                vals[k.strip()] = v.strip().strip("'\"")
    return vals


def fetch():
    e = env("~/.config/ha/robert.env")
    req = urllib.request.Request(e["HA_URL"].rstrip("/") + "/api/states",
                                 headers={"Authorization": "Bearer " + e["HA_TOKEN"]})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main(argv):
    if len(argv) > 2 and argv[1] == "--from":
        with open(argv[2], encoding="utf-8") as f:
            states = json.load(f)
    else:
        states = fetch()
    anon, _ = anonymize(states)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"states": anon}, f, indent=0, sort_keys=True)
    print("snapshot: %d of %d states -> %s" % (len(anon), len(states), OUT))


if __name__ == "__main__":
    main(sys.argv)
