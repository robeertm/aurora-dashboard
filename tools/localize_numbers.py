#!/usr/bin/env python3
"""Make number formatting in card templates follow the interface language.

Card templates that build a number with `toFixed(n)` always print a dot, whatever the
language of the interface ("19.1 °C" where German reads "19,1 °C"). This appends the
decimal separator of the interface language to every such call.

Usage:
  localize_numbers.py text FILE            rewrite a YAML/JSON file in place (text level)
  localize_numbers.py lovelace IN OUT      rewrite a Lovelace config (JSON), only template strings

Idempotent. Calls inside parseFloat(...) stay untouched: they feed a number, not text.
"""
import json
import re
import sys

# The replacement uses no quote and no backslash, so it is valid inside YAML strings of
# every quoting style and inside JSON.
SEP = "(1.1).toLocaleString(hass.locale?.language||hass.language).charAt(1)"
MARK = ".replace(/[.]/, " + SEP + ")"
CALL = re.compile(r"\.toFixed\((\d+)\)")
PARSE_FLOAT_ONLY = re.compile(r"parseFloat\(([A-Za-z_]\w*)\.toFixed\((\w+)\)\)")


def fix(text):
    if "Intl.NumberFormat" in text:
        return text  # already formats by language; its toFixed calls are fallbacks or parsed numbers
    out, pos = [], 0
    for m in CALL.finditer(text):
        before = text[max(0, m.start() - 60):m.start()]
        after = text[m.end():m.end() + 14]
        # a number being parsed, not text being shown
        if re.search(r"parseFloat\([^;{}]*$", before) and not re.search(r"\)\s*\)", before[-3:] or ""):
            if re.search(r"parseFloat\([^;{}()]*(\([^()]*\))?[^;{}()]*$", before):
                continue
        if after.startswith(".replace("):
            continue
        out.append(text[pos:m.end()])
        out.append(MARK)
        pos = m.end()
    out.append(text[pos:])
    text = "".join(out)

    # `parseFloat(v.toFixed(1))` used as the shown value: drops trailing zeros, prints a dot
    def shown(m):
        return m.group(0) + ".toString()" + MARK
    # only where the parsed number is concatenated into text, i.e. followed by `)` of a
    # ternary or by `+`, never where it is assigned (`let n = parseFloat(...)`)
    res, pos = [], 0
    for m in PARSE_FLOAT_ONLY.finditer(text):
        before = text[max(0, m.start() - 12):m.start()]
        after = text[m.end():m.end() + 12]
        if re.search(r"=\s*$", before) or after.startswith(".toString()"):
            continue
        if not (re.match(r"\s*\)\s*\+", after) or re.match(r"\s*\+", after)):
            continue
        res.append(text[pos:m.end()])
        res.append(".toString()" + MARK)
        pos = m.end()
    res.append(text[pos:])
    return "".join(res)


def fix_yaml(text):
    """Line by line (one scalar per line), leaving the generated car view (`- title: Car`
    up to the next view) alone: tools/build_car_view.py owns it."""
    out, in_car = [], False
    for line in text.splitlines(True):
        if line.startswith("- "):
            in_car = line.startswith("- title: Car")
        out.append(line if in_car else fix(line))
    return "".join(out)


def walk(o):
    if isinstance(o, dict):
        return {k: (fix(v) if isinstance(v, str) and "toFixed" in v and k in ("state_display", "label", "name", "state") else walk(v)) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    return o


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "text":
        t = open(sys.argv[2]).read()
        open(sys.argv[2], "w").write(fix_yaml(t))
    elif len(sys.argv) == 4 and sys.argv[1] == "lovelace":
        cfg = json.load(open(sys.argv[2]))
        json.dump(walk(cfg), open(sys.argv[3], "w"), ensure_ascii=False)
    else:
        sys.exit(__doc__)
